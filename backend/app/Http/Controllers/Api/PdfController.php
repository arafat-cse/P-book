<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;

class PdfController extends Controller
{
    public function preview(Book $book): Response
    {
        abort_unless($book->is_published && $book->preview_pdf_path, JsonResponse::HTTP_NOT_FOUND);

        return $this->streamPdf($book->preview_pdf_path, "{$book->slug}-preview.pdf");
    }

    public function readerFile(Book $book): Response
    {
        abort_unless($book->pdf_path, JsonResponse::HTTP_NOT_FOUND);

        return $this->streamPdf($book->pdf_path, "{$book->slug}.pdf");
    }

    private function streamPdf(string $relativePath, string $downloadName): Response
    {
        abort_unless(Storage::disk('private')->exists($relativePath), JsonResponse::HTTP_NOT_FOUND);

        return response()->file(Storage::disk('private')->path($relativePath), [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$downloadName.'"',
            'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
            'Pragma' => 'no-cache',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
