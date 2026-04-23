<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PaymentStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'provider' => ['nullable', Rule::in(['bkash', 'nagad', 'rocket', 'bank'])],
            'transaction_id' => ['nullable', 'string', 'min:5', 'max:64', 'unique:payments,transaction_id'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
