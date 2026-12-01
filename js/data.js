/**
 * STYLE NEST — Catalog, Categories, Editorial & Support Data
 */

(function (global) {
  'use strict';

  /**
   * Generates a clean, self-contained Baby Pink & White SVG data-URI fallback
   * so offline environments never show broken image placeholders.
   */
  function makeFallbackSvg(label, accent) {
    const bg = accent || '#FCE5EE';
    const safeLabel = String(label).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="55%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="#F8C8DC"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#g)"/>
      <circle cx="300" cy="255" r="110" fill="#FFFFFF" opacity="0.72"/>
      <path d="M250 255c0-28 22-50 50-50s50 22 50 50-22 50-50 50-50-22-50-50z" fill="none" stroke="#E88BAF" stroke-width="5"/>
      <text x="300" y="420" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#151518">${safeLabel}</text>
      <text x="300" y="458" text-anchor="middle" font-family="sans-serif" font-size="14" letter-spacing="4" fill="#B84C78">STYLE NEST</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const CATEGORIES = [
    {
      id: 't-shirts',
      name: 'T-Shirts',
      image: 'assets/images/mens-tshirt.jpg',
      fallback: makeFallbackSvg('T-Shirts'),
      tagline: 'Breathable organic cotton tees'
    },
    {
      id: 'womens-tops',
      name: "Women's Tops",
      image: 'assets/images/womens-top.jpg',
      fallback: makeFallbackSvg("Women's Tops"),
      tagline: 'Satin drapes & soft silhouettes'
    },
    {
      id: 'shirts',
      name: 'Shirts',
      image: 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=800&q=80',
      fallback: makeFallbackSvg('Shirts'),
      tagline: 'Tailored linen & crisp poplin'
    },
    {
      id: 'trousers',
      name: 'Trousers',
      image: 'assets/images/mens-trousers.jpg',
      fallback: makeFallbackSvg('Trousers'),
      tagline: 'Relaxed pleats & modern tapers'
    },
    {
      id: 'jeans',
      name: 'Jeans',
      image: 'https://images.unsplash.com/photo-1552160753-11115dd355a4?auto=format&fit=crop&w=800&q=80',
      fallback: makeFallbackSvg('Jeans'),
      tagline: 'Premium stretch selvedge denim'
    },
    {
      id: 'dresses',
      name: 'Dresses',
      image: 'assets/images/womens-dress.jpg',
      fallback: makeFallbackSvg('Dresses'),
      tagline: 'Effortless day-to-evening elegance'
    },
    {
      id: 'watches',
      name: 'Watches',
      image: 'https://images.unsplash.com/photo-1754606581494-45e91e678edc?auto=format&fit=crop&w=800&q=80',
      fallback: makeFallbackSvg('Watches'),
      tagline: 'Minimalist analog timepieces'
    },
    {
      id: 'smart-watches',
      name: 'Smart Watches',
      image: 'https://images.unsplash.com/photo-1551355977-8d96e83879d2?auto=format&fit=crop&w=800&q=80',
      fallback: makeFallbackSvg('Smart Watches'),
      tagline: 'Connected wellness & style'
    },
    {
      id: 'caps',
      name: 'Caps',
      image: 'assets/images/cap.jpg',
      fallback: makeFallbackSvg('Caps'),
      tagline: 'Structured cotton twill headwear'
    },
    {
      id: 'shoes',
      name: 'Shoes',
      image: 'assets/images/casual-shoes.jpg',
      fallback: makeFallbackSvg('Shoes'),
      tagline: 'Handcrafted everyday sneakers'
    }
  ];

  const PRODUCTS = [
    {
      id: 'mens-tshirt',
      name: "Men's T-Shirt",
      category: 'T-Shirts',
      price: 499,
      originalPrice: 699,
      rating: 4.8,
      reviews: 214,
      bestseller: true,
      onSale: true,
      image: 'assets/images/mens-tshirt.jpg',
      fallback: makeFallbackSvg("Men's T-Shirt"),
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Ivory Blush', 'Pure White', 'Charcoal'],
      description: 'Crafted from 240 GSM combed organic cotton with a structured crew neckline and ultra-soft enzyme wash. Designed for effortless everyday layering.',
      details: [
        '100% Combed Organic Cotton (240 GSM)',
        'Pre-shrunk breathable relaxed fit',
        'Reinforced ribbed collar that holds shape',
        'Machine wash cold, tumble dry low'
      ]
    },
    {
      id: 'womens-top',
      name: "Women's Top",
      category: "Women's Tops",
      price: 599,
      originalPrice: 899,
      rating: 4.9,
      reviews: 189,
      bestseller: true,
      onSale: true,
      image: 'assets/images/womens-top.jpg',
      fallback: makeFallbackSvg("Women's Top"),
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Baby Pink', 'Pearl White', 'Dusty Rose'],
      description: 'Fluid satin-finish cowl blouse in signature STYLE NEST baby pink. Softly drapes over the collarbone for desk-to-dinner sophistication.',
      details: [
        'Luxe matte-satin viscose blend',
        'Bias-cut drape with subtle sheen',
        'Soft inner facing for opaque comfort',
        'Delicate wash or steam refresh'
      ]
    },
    {
      id: 'mens-trousers',
      name: "Men's Trousers",
      category: 'Trousers',
      price: 899,
      originalPrice: 1299,
      rating: 4.7,
      reviews: 142,
      bestseller: true,
      onSale: true,
      image: 'assets/images/mens-trousers.jpg',
      fallback: makeFallbackSvg("Men's Trousers"),
      sizes: ['28', '30', '32', '34', '36'],
      colors: ['Warm Charcoal', 'Stone Grey', 'Midnight'],
      description: 'Sharp single-pleat tailored trousers with subtle 2-way stretch. Cut in a contemporary tapered silhouette that pairs effortlessly with tees or shirts.',
      details: [
        'Wrinkle-resistant Italian-blend suiting twill',
        'Concealed comfort-stretch waistband',
        'Deep side slash pockets & buttoned welt back pockets',
        'Tailored ankle-skimming taper'
      ]
    },
    {
      id: 'smart-watch',
      name: 'Smart Watch',
      category: 'Smart Watches',
      price: 1999,
      originalPrice: 2999,
      rating: 4.9,
      reviews: 318,
      bestseller: true,
      onSale: true,
      image: 'https://images.unsplash.com/photo-1551355977-8d96e83879d2?auto=format&fit=crop&w=900&q=80',
      fallback: makeFallbackSvg('Smart Watch'),
      sizes: ['40mm', '44mm'],
      colors: ['Rose Gold / Blush', 'Silver / White', 'Matte Black'],
      description: 'AMOLED edge-to-edge smartwatch featuring Bluetooth calling, continuous heart-rate & SpO2 monitoring, and 7-day battery life in a sleek rose-gold finish.',
      details: [
        '1.78" Always-On AMOLED curved glass display',
        'IP68 water & sweat resistance',
        '100+ fitness modes & sleep insights',
        'Interchangeable quick-release soft strap'
      ]
    },
    {
      id: 'cap',
      name: 'Cap',
      category: 'Caps',
      price: 399,
      originalPrice: 599,
      rating: 4.6,
      reviews: 97,
      bestseller: true,
      onSale: true,
      image: 'assets/images/cap.jpg',
      fallback: makeFallbackSvg('Cap'),
      sizes: ['Free Size'],
      colors: ['Baby Pink', 'Ivory White', 'Rose Mauve'],
      description: 'Six-panel structured baseball cap in brushed baby pink cotton twill with tonal stitching and an adjustable brushed-metal clasp.',
      details: [
        '100% Brushed Cotton Twill',
        'Pre-curved sun visor & embroidered eyelets',
        'Moisture-wicking interior sweatband',
        'Adjustable strap (54cm - 61cm)'
      ]
    },
    {
      id: 'womens-dress',
      name: "Women's Dress",
      category: 'Dresses',
      price: 999,
      originalPrice: 1499,
      rating: 4.9,
      reviews: 276,
      bestseller: true,
      onSale: true,
      image: 'assets/images/womens-dress.jpg',
      fallback: makeFallbackSvg("Women's Dress"),
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Soft Blush', 'Rose Quartz', 'Cream'],
      description: 'Romantic wrap-silhouette midi dress tailored in airy georgette crepe. Features delicate flutter sleeves and an adjustable waist tie.',
      details: [
        'Breathable double-lined georgette crepe',
        'Flattering A-line midi length',
        'Concealed side zip with wrap waist tie',
        'Perfect for brunches, dates & celebrations'
      ]
    },
    {
      id: 'jeans',
      name: 'Jeans',
      category: 'Jeans',
      price: 799,
      originalPrice: 1199,
      rating: 4.7,
      reviews: 164,
      bestseller: true,
      onSale: true,
      image: 'https://images.unsplash.com/photo-1552160753-11115dd355a4?auto=format&fit=crop&w=900&q=80',
      fallback: makeFallbackSvg('Jeans'),
      sizes: ['28', '30', '32', '34', '36'],
      colors: ['Classic Light Indigo', 'Sky Wash', 'Soft Charcoal'],
      description: 'Everyday straight-leg denim woven with comfort recovery stretch so it never bags at the knees. Finished with signature rose-copper hardware.',
      details: [
        '12 oz Cotton-Elastane comfort denim',
        'Mid-rise straight fit',
        '5-pocket classic styling with bar-tack seams',
        'Eco-washed with reduced water process'
      ]
    },
    {
      id: 'casual-shoes',
      name: 'Casual Shoes',
      category: 'Shoes',
      price: 1299,
      originalPrice: 1799,
      rating: 4.8,
      reviews: 231,
      bestseller: true,
      onSale: true,
      image: 'assets/images/casual-shoes.jpg',
      fallback: makeFallbackSvg('Casual Shoes'),
      sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
      colors: ['White / Baby Pink', 'All White', 'Blush Suede'],
      description: 'Minimalist court sneakers built from supple vegan tumbled leather with cushioned memory-foam insoles and subtle baby-pink heel tabs.',
      details: [
        'Supple cruelty-free tumbled upper',
        'Cloud-cushion Ortholite-style footbed',
        'Lightweight non-slip cupsole',
        'Breathable cotton-mesh lining'
      ]
    },
    {
      id: 'linen-shirt',
      name: 'Tailored Linen Shirt',
      category: 'Shirts',
      price: 849,
      originalPrice: 1299,
      rating: 4.8,
      reviews: 128,
      bestseller: false,
      onSale: true,
      image: 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=900&q=80',
      fallback: makeFallbackSvg('Tailored Linen Shirt'),
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Crisp White', 'Blush Tint', 'Sand'],
      description: 'Breezy European flax-linen button-down tailored with mother-of-pearl buttons and a relaxed spread collar for warm-weather polish.',
      details: [
        '70% European Flax Linen, 30% Cotton',
        'Mother-of-pearl finish buttons',
        'Curved shirttail hem',
        'Naturally cooling & moisture-wicking'
      ]
    },
    {
      id: 'analog-watch',
      name: 'Rose Gold Analog Watch',
      category: 'Watches',
      price: 1499,
      originalPrice: 2499,
      rating: 4.9,
      reviews: 156,
      bestseller: false,
      onSale: true,
      image: 'https://images.unsplash.com/photo-1754606581494-45e91e678edc?auto=format&fit=crop&w=900&q=80',
      fallback: makeFallbackSvg('Rose Gold Watch'),
      sizes: ['36mm', '40mm'],
      colors: ['Rose Gold / Blush', 'Rose Gold / White'],
      description: 'Ultra-thin 6.5mm brushed rose-gold case paired with a sunlit minimalist dial and sapphire-coated mineral glass for timeless wrist elegance.',
      details: [
        'Japanese Quartz precision movement',
        '316L stainless steel rose-gold PVD case',
        '3 ATM splash & rain resistant',
        'Presented in a velvet STYLE NEST gift box'
      ]
    },
    {
      id: 'blush-blazer',
      name: 'Signature Blush Tailored Blazer',
      category: "Women's Tops",
      price: 1499,
      originalPrice: 2499,
      rating: 5.0,
      reviews: 194,
      bestseller: false,
      onSale: true,
      featured: true,
      image: 'https://images.unsplash.com/photo-1590649917466-06e6e1c3e92d?auto=format&fit=crop&w=900&q=80',
      fallback: makeFallbackSvg('Blush Tailored Blazer'),
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Baby Pink', 'Soft Ivory'],
      description: 'Our iconic double-breasted structured blazer in signature STYLE NEST baby pink. Tailored lapels, satin-lined interior, and effortless drape for statement power dressing.',
      details: [
        'Premium structured crepe suiting with satin lining',
        'Peak lapel & tonal covered buttons',
        'Functional flap pockets & lightly padded shoulders',
        'Limited Edition Seasonal Spotlight'
      ]
    },
    {
      id: 'essential-oversized-tee',
      name: 'Oversized Essential Tee',
      category: 'T-Shirts',
      price: 549,
      originalPrice: 799,
      rating: 4.7,
      reviews: 88,
      bestseller: false,
      onSale: true,
      image: 'assets/images/mens-tshirt.jpg',
      fallback: makeFallbackSvg('Oversized Tee'),
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Soft Blush', 'Optic White'],
      description: 'Drop-shoulder streetwear silhouette cut from plush combed cotton jersey for breathable all-day ease.',
      details: [
        '260 GSM heavyweight loopback jersey',
        'Relaxed drop-shoulder drape',
        'Soft-touch bio-washed finish',
        'Unisex modern proportions'
      ]
    }
  ];

  const BENEFITS = [
    {
      icon: 'truck',
      title: 'Free Shipping Above ₹999',
      description: 'Complimentary express Pan-India delivery on all orders ₹999 and above with real-time tracking.'
    },
    {
      icon: 'refresh',
      title: 'Easy 7-Day Returns',
      description: 'Hassle-free doorstep pickup and instant exchanges or refunds within 7 days of delivery.'
    },
    {
      icon: 'shield',
      title: 'Secure Online Payments',
      description: '256-bit SSL encrypted checkout supporting UPI, Cards, Net Banking, and Cash on Delivery.'
    },
    {
      icon: 'sparkle',
      title: 'Premium Quality Craft',
      description: 'Every garment and accessory undergoes 14-point fabric, stitching, and finish inspection.'
    }
  ];

  const BLOG_POSTS = [
    {
      id: 'pastel-capsule',
      category: 'Style Guide',
      date: 'November 2026',
      title: 'Building a Baby Pink & White Capsule Wardrobe for Every Season',
      excerpt: 'How crisp whites, soft blush tones, and sharp neutral tailoring elevate your daily rotation effortlessly.',
      image: 'https://images.unsplash.com/photo-1590649917466-06e6e1c3e92d?auto=format&fit=crop&w=900&q=80',
      fallback: makeFallbackSvg('Style Guide'),
      readTime: '4 min read',
      content: [
        'A cohesive wardrobe does not require overflowing racks—it thrives on intentional silhouettes and harmonious palettes. Pairing soft baby pink with architectural whites and stone greys instantly softens sharp tailoring while keeping your look fresh.',
        'Start with three foundational anchors: our Crisp Tailored Linen Shirt, Men\'s Charcoal Trousers or Straight-Leg Indigo Jeans, and a statement piece like the Signature Blush Tailored Blazer.',
        'Finish the ensemble with clean low-top white sneakers accented with pastel suede and a rose-gold analog or smart timepiece to tie the tonal story together.'
      ]
    },
    {
      id: 'fabric-care',
      category: 'Craft & Care',
      date: 'November 2026',
      title: 'Silk Satin, Combed Cotton & Linen: Care Rituals That Last',
      excerpt: 'Simple laundering and steaming habits that keep pastel garments luminous and wrinkle-free for years.',
      image: 'assets/images/womens-top.jpg',
      fallback: makeFallbackSvg('Craft & Care'),
      readTime: '3 min read',
      content: [
        'Premium textiles reward gentle care. Heavyweight 240 GSM combed cotton tees maintain their crisp necklines longest when washed inside-out in cold water and dried flat away from direct harsh sunlight.',
        'For bias-cut satin tops and crepe dresses, skip high-heat wringing and opt for a handheld steamer—steam relaxes creases in seconds while preserving natural fiber luster.',
        'Store structured caps on a rounded form and leather-accented sneakers with cedar shoe trees or tissue inserts to maintain factory-fresh geometry.'
      ]
    },
    {
      id: 'accessories-edit',
      category: 'Trends',
      date: 'October 2026',
      title: 'Minimalist Watches & Headwear: Finishing Touches That Matter',
      excerpt: 'Why quiet luxury accessories in rose-gold and brushed twill define modern smart-casual dressing.',
      image: 'https://plus.unsplash.com/premium_photo-1664202526559-e21e9c0fb46a?auto=format&fit=crop&w=900&q=80',
      fallback: makeFallbackSvg('Trends'),
      readTime: '5 min read',
      content: [
        'Even the cleanest tee-and-denim pairing transforms when anchored with thoughtful accessories. A brushed rose-gold watch adds warmth without overpowering minimalist outfits.',
        'Need smart connectivity during busy weekdays? Swap effortlessly to a curved AMOLED smartwatch with a soft blush strap that bridges gym sessions and boardroom meetings seamlessly.',
        'Top off weekend looks with our baby pink cotton twill cap—subtle, sun-ready, and effortlessly modern.'
      ]
    }
  ];

  const SUPPORT_DOCS = {
    faqs: {
      title: 'Frequently Asked Questions',
      sections: [
        {
          q: 'How long does shipping take?',
          a: 'Orders are dispatched within 24 hours and delivered across India in 2–5 business days. Metro cities often receive next-day delivery.'
        },
        {
          q: 'How do I unlock Free Shipping?',
          a: 'All orders with a payable subtotal of ₹999 or more automatically qualify for Free Express Shipping! Orders below ₹999 carry a flat ₹99 delivery fee.'
        },
        {
          q: 'Can I apply promo codes at checkout?',
          a: 'Yes! Use code NEST10 at checkout for an extra 10% off your order total on top of existing sale discounts.'
        },
        {
          q: 'How do I track or cancel my order?',
          a: 'Open the User Account modal from the top navigation bar and view the "My Orders" tab to inspect all placed orders and statuses.'
        }
      ]
    },
    shipping: {
      title: 'Shipping Information',
      sections: [
        {
          q: 'Free Express Shipping Threshold',
          a: 'Enjoy zero shipping fees on every STYLE NEST order above ₹999. Our cart progress bar tracks how close you are in real time.'
        },
        {
          q: 'Dispatch & Packaging',
          a: 'Every order is tissue-wrapped in our signature recyclable baby-pink boutique boxes and sealed with tamper-evident tape.'
        },
        {
          q: 'Delivery Timelines',
          a: 'Tier-1 Metros: 2–3 business days. Rest of India: 3–6 business days. Cash on Delivery is available across 18,000+ PIN codes.'
        }
      ]
    },
    returns: {
      title: '7-Day Easy Return Policy',
      sections: [
        {
          q: '7-Day Hassle-Free Window',
          a: 'If the fit or style is not quite right, request a return or size exchange within 7 days of delivery.'
        },
        {
          q: 'Condition Requirements',
          a: 'Items must be unworn, unwashed, and have original STYLE NEST tags and packaging intact.'
        },
        {
          q: 'Instant Refund Processing',
          a: 'Prepaid orders are refunded to your original payment method within 48 hours of quality check at pickup. COD refunds are transferred via instant UPI.'
        }
      ]
    }
  };

  global.STYLENEST_DATA = {
    CATEGORIES,
    PRODUCTS,
    BENEFITS,
    BLOG_POSTS,
    SUPPORT_DOCS,
    makeFallbackSvg
  };
})(window);
