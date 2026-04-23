<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\User;
use App\Services\PdfPreviewGenerator;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class DemoPlatformSeeder extends Seeder
{
    public function run(): void
    {
        Storage::disk('public')->makeDirectory('books/covers/demo');
        Storage::disk('private')->makeDirectory('books/full/demo');
        Storage::disk('private')->makeDirectory('books/previews/demo');

        User::updateOrCreate(
            ['email' => 'admin@pbook.test'],
            [
                'name' => 'Platform Admin',
                'role' => 'admin',
                'password' => 'password123',
            ]
        );

        User::updateOrCreate(
            ['email' => 'reader@pbook.test'],
            [
                'name' => 'Demo Reader',
                'role' => 'user',
                'password' => 'password123',
            ]
        );

        $books = [
            [
                'title' => 'The Productive Reader',
                'slug' => 'the-productive-reader',
                'author' => 'Mina Rahman',
                'short_description' => 'A practical system for reading deeply, retaining more, and turning books into action.',
                'description' => 'This handbook breaks down reading routines, note systems, and reflection habits for serious digital readers.',
                'price' => 12.99,
                'preview_page_count' => 3,
                'is_featured' => true,
                'is_published' => true,
                'accent' => '#0f766e',
            ],
            [
                'title' => 'Remote Team Systems',
                'slug' => 'remote-team-systems',
                'author' => 'Arif Hossain',
                'short_description' => 'Frameworks, rituals, and dashboards for distributed teams that need clarity and speed.',
                'description' => 'A field guide for async collaboration, meeting discipline, and modern operating cadences across product teams.',
                'price' => 18.50,
                'preview_page_count' => 4,
                'is_featured' => true,
                'is_published' => true,
                'accent' => '#1d4ed8',
            ],
            [
                'title' => 'Laravel for Book Platforms',
                'slug' => 'laravel-for-book-platforms',
                'author' => 'Sara Tasnim',
                'short_description' => 'Build secure content libraries, purchase flows, and reader tools with Laravel and modern APIs.',
                'description' => 'Covers domain modeling, protected file delivery, approval workflows, and scalable dashboard architecture.',
                'price' => 0,
                'preview_page_count' => 5,
                'is_featured' => false,
                'is_published' => true,
                'accent' => '#b45309',
            ],
        ];

        $previewGenerator = app(PdfPreviewGenerator::class);

        foreach ($books as $index => $bookData) {
            $coverPath = "books/covers/demo/{$bookData['slug']}.svg";
            $pdfPath = "books/full/demo/{$bookData['slug']}.pdf";
            $previewPath = "books/previews/demo/{$bookData['slug']}-preview.pdf";

            Storage::disk('public')->put($coverPath, $this->buildCoverSvg($bookData['title'], $bookData['author'], $bookData['accent']));
            $this->writeSamplePdf($pdfPath, $bookData['title'], $bookData['author'], $index + 1);
            $preview = $previewGenerator->generate($pdfPath, $bookData['preview_page_count'], $previewPath);

            Book::updateOrCreate(
                ['slug' => $bookData['slug']],
                [
                    'title' => $bookData['title'],
                    'author' => $bookData['author'],
                    'short_description' => $bookData['short_description'],
                    'description' => $bookData['description'],
                    'price' => $bookData['price'],
                    'preview_page_count' => $bookData['preview_page_count'],
                    'is_featured' => $bookData['is_featured'],
                    'is_published' => $bookData['is_published'],
                    'cover_image_path' => $coverPath,
                    'pdf_path' => $pdfPath,
                    'preview_pdf_path' => $preview['preview_pdf_path'],
                    'total_pages' => $preview['total_pages'],
                ]
            );
        }
    }

    private function writeSamplePdf(string $relativePath, string $title, string $author, int $variant): void
    {
        $pdf = new \FPDF();
        $pdf->SetTitle($title);
        $pdf->SetAuthor($author);

        for ($page = 1; $page <= 10; $page++) {
            $pdf->AddPage();
            $pdf->SetFont('Arial', 'B', 22);
            $pdf->Cell(0, 20, $title, 0, 1);
            $pdf->SetFont('Arial', '', 14);
            $pdf->Cell(0, 10, "Author: {$author}", 0, 1);
            $pdf->Ln(8);
            $pdf->SetFont('Arial', '', 13);
            $pdf->MultiCell(
                0,
                8,
                "Chapter {$page}\n\nThis is seeded sample content for demo book {$variant}. ".
                "Use it to verify the protected PDF reader, preview pages, notes, and bookmark flow.\n\n".
                "Page {$page} includes enough text to make the preview and reader experience feel realistic."
            );
        }

        $pdf->Output('F', Storage::disk('private')->path($relativePath));
    }

    private function buildCoverSvg(string $title, string $author, string $accent): string
    {
        $safeTitle = htmlspecialchars($title, ENT_QUOTES);
        $safeAuthor = htmlspecialchars($author, ENT_QUOTES);

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="960" viewBox="0 0 720 960">
  <defs>
    <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="{$accent}" />
    </linearGradient>
  </defs>
  <rect width="720" height="960" fill="url(#bg)" rx="36" />
  <circle cx="560" cy="180" r="140" fill="rgba(255,255,255,0.08)" />
  <rect x="72" y="120" width="576" height="720" rx="28" fill="rgba(255,255,255,0.08)" />
  <text x="90" y="260" fill="#f8fafc" font-size="54" font-family="Arial, sans-serif" font-weight="700">{$safeTitle}</text>
  <text x="90" y="340" fill="#e2e8f0" font-size="30" font-family="Arial, sans-serif">{$safeAuthor}</text>
  <text x="90" y="780" fill="#cbd5e1" font-size="24" font-family="Arial, sans-serif">Paid Digital Book Platform Demo</text>
</svg>
SVG;
    }
}
