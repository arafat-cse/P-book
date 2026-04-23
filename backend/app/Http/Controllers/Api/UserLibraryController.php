<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserLibraryController extends Controller
{
    public function dashboard(): JsonResponse
    {
        $user = request()->user();

        return response()->json([
            'stats' => [
                'my_books' => $user->bookAccesses()->where('status', 'approved')->count(),
                'all_books' => Book::published()->count(),
                'pending_payments' => $user->payments()->where('status', 'pending')->count(),
                'notes' => $user->notes()->count(),
                'bookmarks' => $user->bookmarks()->count(),
            ],
        ]);
    }

    public function myBooks(): JsonResponse
    {
        $user = request()->user();

        $books = $user->bookAccesses()
            ->where('status', 'approved')
            ->with('book')
            ->latest('granted_at')
            ->get()
            ->filter(fn ($access) => $access->book !== null)
            ->map(fn ($access) => array_merge(
                $access->book->toListArray($user),
                ['granted_at' => $access->granted_at?->toIso8601String()]
            ))
            ->values();

        return response()->json([
            'books' => $books,
        ]);
    }

    public function allBooks(Request $request): JsonResponse
    {
        $user = $request->user();

        $books = Book::published()
            ->with(['accesses' => fn ($query) => $query->where('user_id', $user->id)])
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->toString();

                $query->where(function ($innerQuery) use ($search) {
                    $innerQuery
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('author', 'like', "%{$search}%")
                        ->orWhere('short_description', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('min_price'), fn ($query) => $query->where('price', '>=', $request->input('min_price')))
            ->when($request->filled('max_price'), fn ($query) => $query->where('price', '<=', $request->input('max_price')))
            ->latest()
            ->paginate(min($request->integer('per_page', 12), 24));

        return response()->json([
            'data' => $books->through(fn (Book $book) => $book->toListArray($user))->items(),
            'meta' => [
                'current_page' => $books->currentPage(),
                'last_page' => $books->lastPage(),
                'per_page' => $books->perPage(),
                'total' => $books->total(),
            ],
        ]);
    }

    public function reader(Book $book): JsonResponse
    {
        $user = request()->user();

        return response()->json([
            'book' => $book->toDetailArray($user),
            'notes' => $user->notes()
                ->where('book_id', $book->id)
                ->orderBy('page_number')
                ->get()
                ->map(fn ($note) => [
                    'id' => $note->id,
                    'page_number' => $note->page_number,
                    'note' => $note->note,
                    'updated_at' => $note->updated_at?->toIso8601String(),
                ]),
            'bookmarks' => $user->bookmarks()
                ->where('book_id', $book->id)
                ->orderBy('page_number')
                ->get()
                ->map(fn ($bookmark) => [
                    'id' => $bookmark->id,
                    'page_number' => $bookmark->page_number,
                    'label' => $bookmark->label,
                    'updated_at' => $bookmark->updated_at?->toIso8601String(),
                ]),
            'watermark' => $user->email,
        ]);
    }
}
