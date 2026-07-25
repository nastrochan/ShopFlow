<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use Stripe\Stripe;
use Stripe\PaymentIntent;
use Stripe\Refund;
use Stripe\Exception\ApiErrorException;

class PaymentService
{
    public function __construct()
    {
        Stripe::setApiKey(config('services.stripe.secret'));
    }

    public function createPaymentIntent(Order $order): PaymentIntent
    {
        try {
            return PaymentIntent::create([
                'amount' => (int) ($order->total * 100),
                'currency' => strtolower($order->currency),
                'payment_method_types' => ['card'],
                'metadata' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                ],
                'automatic_payment_methods' => [
                    'enabled' => true,
                ],
            ]);
        } catch (ApiErrorException $e) {
            throw new \RuntimeException('Payment intent creation failed: ' . $e->getMessage());
        }
    }

    public function confirmPayment(string $paymentIntentId): PaymentIntent
    {
        try {
            return PaymentIntent::retrieve($paymentIntentId);
        } catch (ApiErrorException $e) {
            throw new \RuntimeException('Payment confirmation failed: ' . $e->getMessage());
        }
    }

    public function refund(Order $order, ?float $amount = null): Refund
    {
        $payment = $order->payments()->where('status', 'completed')->first();
        
        if (!$payment || !$payment->transaction_id) {
            throw new \RuntimeException('No payment to refund');
        }

        try {
            return Refund::create([
                'payment_intent' => $payment->transaction_id,
                'amount' => $amount ? (int) ($amount * 100) : null,
                'metadata' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                ],
            ]);
        } catch (ApiErrorException $e) {
            throw new \RuntimeException('Refund failed: ' . $e->getMessage());
        }
    }

    public function handleWebhook(string $payload, string $sigHeader): \Stripe\Event
    {
        $webhookSecret = config('services.stripe.webhook_secret');
        
        try {
            return \Stripe\Webhook::constructEvent(
                $payload, $sigHeader, $webhookSecret
            );
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            throw new \RuntimeException('Webhook signature verification failed');
        }
    }
}