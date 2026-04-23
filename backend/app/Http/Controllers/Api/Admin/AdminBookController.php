<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BookStoreRequest;
use App\Http\Requests\Admin\BookUpdateRequest;
use App\Models\Book;
use App\Services\BookFileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminBookController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $books = Book::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->toString();

                $query->where(function ($innerQuery) use ($search) {
                    $innerQuery
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('author', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(min($request->integer('per_page', 12), 50));

        return response()->json([
            'data' => $books->through(fn (Book $book) => $book->toDetailArray())->items(),
            'meta' => [
                'current_page' => $books->currentPage(),
                'last_page' => $books->lastPage(),
                'per_page' => $books->perPage(),
                'total' => $books->total(),
            ],
        ]);
    }

    public function store(BookStoreRequest $request, BookFileService $fileService): JsonResponse
    {
        $validated = $request->validated();

        $book = DB::transaction(function () use ($validated, $request, $fileService) {
            $assets = $fileService->createFromUpload(
                $request->file('cover_image'),
                $request->file('pdf'),
                (int) $validated['preview_page_count']
            );

            return Book::create([
                'title' => $validated['title'],
                'slug' => $this->generateUniqueSlug($validated['title']),
                'author' => $validated['author'] ?? null,
                'short_description' => $validated['short_description'],
                'description' => $validated['description'],
                'price' => $validated['price'],
                'preview_page_count' => $validated['preview_page_count'],
                'is_featured' => (bool) ($validated['is_featured'] ?? false),
                'is_published' => array_key_exists('is_published', $validated) ? (bool) $validated['is_published'] : true,
                ...$assets,
            ]);
        });

        return response()->json([
            'message' => 'Book created successfully.',
            'book' => $book->toDetailArray(),
        ], JsonResponse::HTTP_CREATED);
    }

    public function show(Book $book): JsonResponse
    {
        return response()->json([
            'book' => $book->toDetailArray(),
        ]);
    }

    public function update(BookUpdateRequest $request, Book $book, BookFileService $fileService): JsonResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated, $request, $book, $fileService) {
            $previewPageCount = (int) ($validated['preview_page_count'] ?? $book->preview_page_count);
            $assets = $fileService->updateFromUpload(
                $book,
                $request->file('cover_image'),
                $request->file('pdf'),
                $previewPageCount
            );

            $book->update([
                'title' => $validated['title'] ?? $book->title,
                'slug' => array_key_exists('title', $validated)
                    ? $this->generateUniqueSlug($validated['title'], $book)
                    : $book->slug,
                'author' => $validated['author'] ?? $book->author,
                'short_description' => $validated['short_description'] ?? $book->short_description,
                'description' => $validated['description'] ?? $book->description,
                'price' => $validated['price'] ?? $book->price,
                'preview_page_count' => $previewPageCount,
                'is_featured' => array_key_exists('is_featured', $validated) ? (bool) $validated['is_featured'] : $book->is_featured,
                'is_published' => array_key_exists('is_published', $validated) ? (bool) $validated['is_published'] : $book->is_published,
                ...$assets,
            ]);
        });

        return response()->json([
            'message' => 'Book updated successfully.',
            'book' => $book->fresh()->toDetailArray(),
        ]);
    }

    public function destroy(Book $book, BookFileService $fileService): JsonResponse
    {
        $fileService->deleteBookAssets($book);
        $book->delete();

        return response()->json([
            'message' => 'Book deleted successfully.',
        ]);
    }

    private function generateUniqueSlug(string $title, ?Book $ignoreBook = null): string
    {
        $base = Str::slug($title) ?: 'book';
        $slug = $base;
        $counter = 2;

        while (
            Book::query()
                ->when($ignoreBook, fn ($query) => $query->whereKeyNot($ignoreBook->id))
                ->where('slug', $slug)
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
