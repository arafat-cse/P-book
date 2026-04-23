<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BookmarkStoreRequest;
use App\Models\Book;
use App\Models\Bookmark;
use Illuminate\Http\JsonResponse;

class BookmarkController extends Controller
{
    public function index(): JsonResponse
    {
        $bookmarks = request()->user()->bookmarks()
            ->with('book')
            ->latest('updated_at')
            ->get()
            ->map(fn (Bookmark $bookmark) => [
                'id' => $bookmark->id,
                'page_number' => $bookmark->page_number,
                'label' => $bookmark->label,
                'updated_at' => $bookmark->updated_at?->toIso8601String(),
                'book' => $bookmark->book?->toListArray(request()->user()),
            ]);

        return response()->json([
            'bookmarks' => $bookmarks,
        ]);
    }

    public function store(BookmarkStoreRequest $request, Book $book): JsonResponse
    {
        $bookmark = Bookmark::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'book_id' => $book->id,
                'page_number' => $request->integer('page_number'),
            ],
            [
                'label' => $request->input('label'),
            ]
        );

        return response()->json([
            'message' => 'Bookmark saved successfully.',
            'bookmark' => [
                'id' => $bookmark->id,
                'page_number' => $bookmark->page_number,
                'label' => $bookmark->label,
                'updated_at' => $bookmark->updated_at?->toIso8601String(),
            ],
        ], JsonResponse::HTTP_CREATED);
    }

    public function destroy(Bookmark $bookmark): JsonResponse
    {
        abort_unless($bookmark->user_id === request()->user()->id, JsonResponse::HTTP_FORBIDDEN);
        $bookmark->delete();

        return response()->json([
            'message' => 'Bookmark deleted successfully.',
        ]);
    }
}
