<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicBookController extends Controller
{
    public function home(): JsonResponse
    {
        $featuredBooks = Book::published()
            ->where('is_featured', true)
            ->latest()
            ->take(4)
            ->get()
            ->map(fn (Book $book) => $book->toListArray());

        $latestBooks = Book::published()
            ->latest()
            ->take(6)
            ->get()
            ->map(fn (Book $book) => $book->toListArray());

        return response()->json([
            'hero' => [
                'headline' => 'Read premium digital books with secure access and seamless note-taking.',
                'subheadline' => 'Purchase books, submit payments, and read them inside a protected browser-based reader.',
            ],
            'featured_books' => $featuredBooks,
            'latest_books' => $latestBooks,
            'stats' => [
                'books' => Book::published()->count(),
                'readers' => User::where('role', 'user')->count(),
            ],
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $books = Book::published()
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
            ->when($request->boolean('featured'), fn ($query) => $query->where('is_featured', true))
            ->latest()
            ->paginate(min($request->integer('per_page', 12), 24));

        return response()->json([
            'data' => $books->through(fn (Book $book) => $book->toListArray())->items(),
            'meta' => [
                'current_page' => $books->currentPage(),
                'last_page' => $books->lastPage(),
                'per_page' => $books->perPage(),
                'total' => $books->total(),
            ],
        ]);
    }

    public function show(Book $book): JsonResponse
    {
        abort_unless($book->is_published, JsonResponse::HTTP_NOT_FOUND);

        return response()->json([
            'book' => $book->toDetailArray(),
        ]);
    }
}
