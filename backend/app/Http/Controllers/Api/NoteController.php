<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\NoteStoreRequest;
use App\Models\Book;
use App\Models\Note;
use Illuminate\Http\JsonResponse;

class NoteController extends Controller
{
    public function index(): JsonResponse
    {
        $notes = request()->user()->notes()
            ->with('book')
            ->latest('updated_at')
            ->get()
            ->map(fn (Note $note) => [
                'id' => $note->id,
                'page_number' => $note->page_number,
                'note' => $note->note,
                'updated_at' => $note->updated_at?->toIso8601String(),
                'book' => $note->book?->toListArray(request()->user()),
            ]);

        return response()->json([
            'notes' => $notes,
        ]);
    }

    public function store(NoteStoreRequest $request, Book $book): JsonResponse
    {
        $note = Note::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'book_id' => $book->id,
                'page_number' => $request->integer('page_number'),
            ],
            [
                'note' => $request->string('note')->toString(),
            ]
        );

        return response()->json([
            'message' => 'Note saved successfully.',
            'note' => [
                'id' => $note->id,
                'page_number' => $note->page_number,
                'note' => $note->note,
                'updated_at' => $note->updated_at?->toIso8601String(),
            ],
        ], JsonResponse::HTTP_CREATED);
    }

    public function destroy(Note $note): JsonResponse
    {
        abort_unless($note->user_id === request()->user()->id, JsonResponse::HTTP_FORBIDDEN);
        $note->delete();

        return response()->json([
            'message' => 'Note deleted successfully.',
        ]);
    }
}
