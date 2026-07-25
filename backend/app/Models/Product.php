<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name', 'slug', 'description', 'short_description', 'sku',
        'price', 'compare_at_price', 'cost_price', 'currency',
        'track_quantity', 'quantity', 'low_stock_threshold',
        'allow_backorder', 'weight', 'dimensions',
        'status', 'is_featured', 'requires_shipping',
        'tax_class', 'meta_title', 'meta_description',
        'published_at'
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'compare_at_price' => 'decimal:2',
        'cost_price' => 'decimal:2',
        'weight' => 'decimal:2',
        'dimensions' => 'array',
        'is_featured' => 'boolean',
        'requires_shipping' => 'boolean',
        'track_quantity' => 'boolean',
        'allow_backorder' => 'boolean',
        'published_at' => 'datetime',
    ];

    protected $appends = ['in_stock', 'discount_percentage', 'primary_image'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('position');
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)->orderBy('position');
    }

    public function options(): HasMany
    {
        return $this->hasMany(ProductOption::class)->orderBy('position');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'product_tags');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class)->where('is_approved', true);
    }

    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function wishlistItems(): HasMany
    {
        return $this->hasMany(WishlistItem::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            });
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function getInStockAttribute(): bool
    {
        if (!$this->track_quantity) return true;
        return $this->quantity > 0 || $this->allow_backorder;
    }

    public function getDiscountPercentageAttribute(): ?int
    {
        if (!$this->compare_at_price || $this->compare_at_price <= $this->price) {
            return null;
        }
        return round((($this->compare_at_price - $this->price) / $this->compare_at_price) * 100);
    }

    public function getPrimaryImageAttribute(): ?string
    {
        return $this->images()->first()?->url;
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}