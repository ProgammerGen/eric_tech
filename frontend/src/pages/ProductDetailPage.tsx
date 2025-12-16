import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { getProduct } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Minus, Plus, ShoppingBag } from 'lucide-react';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  stock: number;
  featured: boolean;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { addItem, updateQuantity, removeItem, items, isInCart } = useCart();

  useEffect(() => {
    if (id) {
      loadProduct(id);
    }
  }, [id]);

  const loadProduct = async (productId: string) => {
    try {
      setLoading(true);
      const response = await getProduct(productId);
      if (response.success) {
        setProduct(response.data);
      }
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const cartItem = useMemo(() => {
    if (!product) return null;
    return items.find((item) => item.productId === product._id);
  }, [items, product]);

  const isInCartState = useMemo(() => {
    return product ? isInCart(product._id) : false;
  }, [product, isInCart]);

  const handleAddToCart = () => {
    if (product) {
      addItem({
        productId: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
      });
    }
  };

  const handleIncreaseQuantity = () => {
    if (product && cartItem) {
      const newQuantity = cartItem.quantity + 1;
      if (newQuantity <= product.stock) {
        updateQuantity(product._id, newQuantity);
      }
    }
  };

  const handleDecreaseQuantity = () => {
    if (product && cartItem) {
      const newQuantity = cartItem.quantity - 1;
      if (newQuantity > 0) {
        updateQuantity(product._id, newQuantity);
      } else {
        removeItem(product._id);
      }
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading product...</div>;
  }

  if (!product) {
    return <div className="text-center py-8">Product not found</div>;
  }

  const isOutOfStock = product.stock === 0;
  const currentQuantity = cartItem?.quantity || 0;
  const canIncrease = currentQuantity < product.stock;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <div className="aspect-video bg-muted rounded-md mb-4 overflow-hidden relative">
            {product.imageUrl ? (
              <>
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      const fallback = parent.querySelector('.image-fallback') as HTMLElement;
                      if (fallback) {
                        fallback.style.display = 'flex';
                      }
                    }
                  }}
                />
                <div className="image-fallback w-full h-full absolute inset-0 flex items-center justify-center" style={{ display: 'none' }}>
                  <div className="text-center">
                    <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Image not available</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No image available</p>
                </div>
              </div>
            )}
          </div>
          <CardTitle className="text-3xl">{product.name}</CardTitle>
          <CardDescription className="text-lg">{product.category}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">{product.description}</p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t">
            <div>
              <p className="text-3xl font-bold">${product.price.toFixed(2)}</p>
              <p className={`text-sm ${isOutOfStock ? 'text-destructive' : 'text-muted-foreground'}`}>
                {isOutOfStock
                  ? 'Out of Stock'
                  : `Stock: ${product.stock} available${
                      isInCartState ? ` (${currentQuantity} in cart)` : ''
                    }`}
              </p>
            </div>
            {isInCartState ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 border rounded-lg p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9"
                    onClick={handleDecreaseQuantity}
                    disabled={isOutOfStock}
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-semibold text-lg">
                    {currentQuantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9"
                    onClick={handleIncreaseQuantity}
                    disabled={isOutOfStock || !canIncrease}
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {!canIncrease && (
                  <p className="text-xs text-muted-foreground">Max stock reached</p>
                )}
              </div>
            ) : (
              <Button
                size="lg"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="w-full sm:w-auto"
              >
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

