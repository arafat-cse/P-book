<?php

use App\Http\Controllers\Api\Admin\AdminBookController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminPaymentController;
use App\Http\Controllers\Api\Admin\AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookmarkController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\NoteController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PdfController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\PublicBookController;
use App\Http\Controllers\Api\UserLibraryController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/home', [PublicBookController::class, 'home']);
    Route::get('/books', [PublicBookController::class, 'index']);
    Route::get('/books/{book}', [PublicBookController::class, 'show']);
    Route::post('/contact', [ContactController::class, 'store']);

    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/admin/login', [AuthController::class, 'adminLogin']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::get('/dashboard', [UserLibraryController::class, 'dashboard']);
        Route::get('/my-books', [UserLibraryController::class, 'myBooks']);
        Route::get('/library/books', [UserLibraryController::class, 'allBooks']);
        Route::get('/books/{book}/preview', [PdfController::class, 'preview'])->name('books.preview');
        Route::get('/books/{book}/reader', [UserLibraryController::class, 'reader'])->middleware('book.access');
        Route::get('/books/{book}/file', [PdfController::class, 'readerFile'])->middleware('book.access')->name('books.reader.file');
        Route::post('/books/{book}/payments', [PaymentController::class, 'store']);
        Route::get('/payments', [PaymentController::class, 'index']);

        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::put('/profile/password', [ProfileController::class, 'updatePassword']);

        Route::get('/notes', [NoteController::class, 'index']);
        Route::post('/books/{book}/notes', [NoteController::class, 'store'])->middleware('book.access');
        Route::delete('/notes/{note}', [NoteController::class, 'destroy']);

        Route::get('/bookmarks', [BookmarkController::class, 'index']);
        Route::post('/books/{book}/bookmarks', [BookmarkController::class, 'store'])->middleware('book.access');
        Route::delete('/bookmarks/{bookmark}', [BookmarkController::class, 'destroy']);

        Route::prefix('admin')->middleware('admin')->group(function (): void {
            Route::get('/dashboard', [AdminDashboardController::class, 'index']);
            Route::apiResource('/books', AdminBookController::class);
            Route::get('/payments', [AdminPaymentController::class, 'index']);
            Route::patch('/payments/{payment}/approve', [AdminPaymentController::class, 'approve']);
            Route::patch('/payments/{payment}/reject', [AdminPaymentController::class, 'reject']);

            Route::get('/users', [AdminUserController::class, 'index']);
            Route::get('/users/{user}/accesses', [AdminUserController::class, 'userAccesses']);
            Route::patch('/users/accesses/{access}', [AdminUserController::class, 'toggleAccess']);
        });
    });
});
