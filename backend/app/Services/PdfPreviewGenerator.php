<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use setasign\Fpdi\Fpdi;

class PdfPreviewGenerator
{
    public function generate(string $sourceRelativePath, int $previewPageCount, ?string $targetRelativePath = null): array
    {
        $sourcePath = Storage::disk('private')->path($sourceRelativePath);
        $preview = new Fpdi();
        $pageCount = $preview->setSourceFile($sourcePath);

        $targetRelativePath ??= 'books/previews/'.Str::uuid().'.pdf';
        Storage::disk('private')->makeDirectory(dirname($targetRelativePath));

        $pagesToExport = min(max($previewPageCount, 1), $pageCount);

        for ($pageNumber = 1; $pageNumber <= $pagesToExport; $pageNumber++) {
            $templateId = $preview->importPage($pageNumber);
            $size = $preview->getTemplateSize($templateId);

            $preview->AddPage(
                $size['width'] > $size['height'] ? 'L' : 'P',
                [$size['width'], $size['height']]
            );
            $preview->useTemplate($templateId);
        }

        $preview->Output('F', Storage::disk('private')->path($targetRelativePath));

        return [
            'total_pages' => $pageCount,
            'preview_pdf_path' => $targetRelativePath,
        ];
    }
}
