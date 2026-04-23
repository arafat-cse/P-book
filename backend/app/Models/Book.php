<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

class Book extends Model
{
    /** @use HasFactory<\Database\Factories\BookFactory> */
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'author',
        'short_description',
        'description',
        'price',
        'preview_page_count',
        'total_pages',
        'is_featured',
        'is_published',
        'cover_image_path',
        'pdf_path',
        'preview_pdf_path',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'preview_page_count' => 'integer',
            'total_pages' => 'integer',
            'is_featured' => 'boolean',
            'is_published' => 'boolean',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function accesses(): HasMany
    {
        return $this->hasMany(UserBookAccess::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function notes(): HasMany
    {
        return $this->hasMany(Note::class);
    }

    public function bookmarks(): HasMany
    {
        return $this->hasMany(Bookmark::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_book_access')
            ->withPivot(['status', 'payment_id', 'granted_at'])
            ->withTimestamps();
    }

    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }

    public function getCoverUrlAttribute(): ?string
    {
        return $this->cover_image_path ? Storage::disk('public')->url($this->cover_image_path) : null;
    }

    public function getPreviewUrlAttribute(): ?string
    {
        return $this->preview_pdf_path ? URL::route('books.preview', $this) : null;
    }

    public function getReaderUrlAttribute(): ?string
    {
        return $this->pdf_path ? URL::route('books.reader.file', $this) : null;
    }

    public function accessStatusForUser(?User $user): ?string
    {
        if (! $user) {
            return null;
        }

        if ($this->relationLoaded('accesses')) {
            return $this->accesses
                ->where('user_id', $user->getKey())
                ->sortByDesc('updated_at')
                ->first()?->status;
        }

        return $this->accesses()
            ->where('user_id', $user->getKey())
            ->value('status');
    }

    public function toListArray(?User $user = null): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'author' => $this->author,
            'price' => (float) $this->price,
            'short_description' => $this->short_description,
            'cover_url' => $this->cover_url,
            'is_featured' => $this->is_featured,
            'preview_page_count' => $this->preview_page_count,
            'preview_url' => $this->preview_url,
            'access_status' => $this->accessStatusForUser($user),
        ];
    }

    public function toDetailArray(?User $user = null): array
    {
        return array_merge($this->toListArray($user), [
            'description' => $this->description,
            'total_pages' => $this->total_pages,
            'is_published' => $this->is_published,
            'reader_url' => $user && $this->accessStatusForUser($user) === 'approved' ? $this->reader_url : null,
        ]);
    }
}
