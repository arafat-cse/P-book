<?php

namespace App\Services;

use App\Models\Book;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class BookFileService
{
    public function __construct(
        private readonly PdfPreviewGenerator $previewGenerator,
    ) {
    }

    public function createFromUpload(UploadedFile $coverImage, UploadedFile $pdfFile, int $previewPageCount): array
    {
        $coverPath = $coverImage->store('books/covers', 'public');
        $pdfPath = $pdfFile->store('books/full', 'private');
        $preview = $this->previewGenerator->generate($pdfPath, $previewPageCount);

        return [
            'cover_image_path' => $coverPath,
            'pdf_path' => $pdfPath,
            'preview_pdf_path' => $preview['preview_pdf_path'],
            'total_pages' => $preview['total_pages'],
        ];
    }

    public function updateFromUpload(Book $book, ?UploadedFile $coverImage, ?UploadedFile $pdfFile, int $previewPageCount): array
    {
        $payload = [
            'cover_image_path' => $book->cover_image_path,
            'pdf_path' => $book->pdf_path,
            'preview_pdf_path' => $book->preview_pdf_path,
            'total_pages' => $book->total_pages,
        ];

        if ($coverImage) {
            if ($book->cover_image_path) {
                Storage::disk('public')->delete($book->cover_image_path);
            }

            $payload['cover_image_path'] = $coverImage->store('books/covers', 'public');
        }

        if ($pdfFile) {
            if ($book->pdf_path) {
                Storage::disk('private')->delete($book->pdf_path);
            }

            if ($book->preview_pdf_path) {
                Storage::disk('private')->delete($book->preview_pdf_path);
            }

            $payload['pdf_path'] = $pdfFile->store('books/full', 'private');
            $preview = $this->previewGenerator->generate($payload['pdf_path'], $previewPageCount);

            $payload['preview_pdf_path'] = $preview['preview_pdf_path'];
            $payload['total_pages'] = $preview['total_pages'];

            return $payload;
        }

        if ($book->pdf_path) {
            if ($book->preview_pdf_path) {
                Storage::disk('private')->delete($book->preview_pdf_path);
            }

            $preview = $this->previewGenerator->generate($book->pdf_path, $previewPageCount);
            $payload['preview_pdf_path'] = $preview['preview_pdf_path'];
            $payload['total_pages'] = $preview['total_pages'];
        }

        return $payload;
    }

    public function deleteBookAssets(Book $book): void
    {
        if ($book->cover_image_path) {
            Storage::disk('public')->delete($book->cover_image_path);
        }

        if ($book->pdf_path) {
            Storage::disk('private')->delete($book->pdf_path);
        }

        if ($book->preview_pdf_path) {
            Storage::disk('private')->delete($book->preview_pdf_path);
        }
    }
}
