export const SECTION_CATEGORIES = [
  {
    id: 'structure',
    label: 'Structure',
    icon: '🏗️',
    sections: [
      {
        type: 'hero',
        label: 'Hero Section',
        icon: '🎨',
        description: 'Full-width hero with image, title & CTA',
        defaults: {
          title: 'Welcome to Our Store',
          subtitle: 'Discover amazing products at great prices',
          buttonText: 'Shop Now',
          buttonLink: '/shop',
          secondaryButtonText: '',
          secondaryButtonLink: '',
          image: '',
          bgColor: '#0f172a',
          textColor: '#ffffff',
          alignment: 'center',
          height: 'large',
          overlayOpacity: 40,
        },
      },
      {
        type: 'features',
        label: 'Features',
        icon: '✨',
        description: 'Feature cards with icons',
        defaults: {
          title: 'Why Choose Us',
          subtitle: 'We provide the best shopping experience',
          columns: 3,
          items: [
            { icon: '🚚', title: 'Free Shipping', description: 'On all orders over ৳2000' },
            { icon: '🔒', title: 'Secure Payment', description: '100% safe & encrypted' },
            { icon: '↩️', title: 'Easy Returns', description: '7-day return policy' },
          ],
          bgColor: '#f8fafc',
          textColor: '#0f172a',
        },
      },
      {
        type: 'text-block',
        label: 'Text Block',
        icon: '📝',
        description: 'Rich text content section',
        defaults: {
          title: '',
          content: '',
          alignment: 'left',
          bgColor: '#ffffff',
          textColor: '#0f172a',
          maxWidth: '800px',
        },
      },
      {
        type: 'image-banner',
        label: 'Image Banner',
        icon: '🖼️',
        description: 'Full-width image banner',
        defaults: {
          image: '',
          link: '',
          alt: '',
          height: 'auto',
          borderRadius: '0',
        },
      },
    ],
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce',
    icon: '🛍️',
    sections: [
      {
        type: 'single-product',
        label: 'Single Product',
        icon: '📦',
        description: 'Showcase one product in detail',
        defaults: {
          product: null,
          layout: 'side-by-side',
          showPrice: true,
          showDescription: true,
          showButton: true,
          buttonText: 'Buy Now',
          bgColor: '#ffffff',
          imagePosition: 'left',
        },
      },
      {
        type: 'product-grid',
        label: 'Product Grid',
        icon: '🛍️',
        description: 'Grid of multiple products',
        defaults: {
          title: 'Featured Products',
          subtitle: 'Hand-picked items just for you',
          products: [],
          columns: 4,
          showPrice: true,
          showButton: true,
          buttonText: 'Add to Cart',
          bgColor: '#ffffff',
          maxProducts: 8,
        },
      },
      {
        type: 'pricing',
        label: 'Pricing',
        icon: '💰',
        description: 'Pricing comparison cards',
        defaults: {
          title: 'Choose Your Plan',
          subtitle: '',
          plans: [
            { name: 'Basic', price: '৳999', period: '/month', features: ['Feature 1', 'Feature 2'], highlighted: false, buttonText: 'Get Started' },
            { name: 'Pro', price: '৳1999', period: '/month', features: ['Feature 1', 'Feature 2', 'Feature 3'], highlighted: true, buttonText: 'Get Started' },
            { name: 'Enterprise', price: '৳4999', period: '/month', features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4'], highlighted: false, buttonText: 'Contact Us' },
          ],
          bgColor: '#f8fafc',
        },
      },
    ],
  },
  {
    id: 'marketing',
    label: 'Marketing',
    icon: '📣',
    sections: [
      {
        type: 'cta',
        label: 'Call to Action',
        icon: '🎯',
        description: 'Attention-grabbing CTA block',
        defaults: {
          title: 'Ready to Get Started?',
          subtitle: 'Join thousands of happy customers today',
          buttonText: 'Shop Now',
          buttonLink: '/shop',
          bgColor: '#10b981',
          textColor: '#ffffff',
          style: 'gradient',
        },
      },
      {
        type: 'testimonial',
        label: 'Testimonials',
        icon: '💬',
        description: 'Customer reviews',
        defaults: {
          title: 'What Our Customers Say',
          items: [
            { name: 'Sarah Ahmed', text: 'Amazing quality and fast delivery!', rating: 5, avatar: '', designation: 'Verified Buyer' },
            { name: 'Rahim Khan', text: 'Best online store in Bangladesh.', rating: 5, avatar: '', designation: 'Regular Customer' },
          ],
          layout: 'grid',
          bgColor: '#f8fafc',
        },
      },
      {
        type: 'faq',
        label: 'FAQ',
        icon: '❓',
        description: 'Frequently asked questions',
        defaults: {
          title: 'Frequently Asked Questions',
          subtitle: '',
          items: [
            { question: 'What is your return policy?', answer: 'We offer a 7-day return policy for all products.' },
            { question: 'How long does shipping take?', answer: 'Standard delivery takes 3-5 business days.' },
            { question: 'Do you offer cash on delivery?', answer: 'Yes, COD is available across Bangladesh.' },
          ],
          bgColor: '#ffffff',
        },
      },
      {
        type: 'social-proof',
        label: 'Social Proof',
        icon: '👥',
        description: 'Stats and trust badges',
        defaults: {
          items: [
            { number: '10K+', label: 'Happy Customers' },
            { number: '50K+', label: 'Products Sold' },
            { number: '4.8★', label: 'Average Rating' },
            { number: '99%', label: 'Satisfaction' },
          ],
          bgColor: '#0f172a',
          textColor: '#ffffff',
        },
      },
      {
        type: 'countdown',
        label: 'Countdown',
        icon: '⏰',
        description: 'Sale countdown timer',
        defaults: {
          title: 'Flash Sale Ends In',
          endDate: '',
          bgColor: '#dc2626',
          textColor: '#ffffff',
        },
      },
      {
        type: 'newsletter',
        label: 'Newsletter',
        icon: '📧',
        description: 'Email subscription',
        defaults: {
          title: 'Stay Updated',
          subtitle: 'Get the latest deals delivered to your inbox',
          buttonText: 'Subscribe',
          bgColor: '#f8fafc',
          textColor: '#0f172a',
        },
      },
    ],
  },
  {
    id: 'media',
    label: 'Media',
    icon: '🎬',
    sections: [
      {
        type: 'video',
        label: 'Video',
        icon: '🎬',
        description: 'YouTube/Vimeo embed',
        defaults: {
          title: '',
          url: '',
          bgColor: '#000000',
        },
      },
      {
        type: 'image-gallery',
        label: 'Image Gallery',
        icon: '📸',
        description: 'Grid of images',
        defaults: {
          title: '',
          images: [],
          columns: 3,
        },
      },
    ],
  },
  {
    id: 'layout',
    label: 'Layout',
    icon: '📐',
    sections: [
      {
        type: 'spacer',
        label: 'Spacer',
        icon: '↕️',
        description: 'Empty space',
        defaults: { height: 40 },
      },
      {
        type: 'divider',
        label: 'Divider',
        icon: '➖',
        description: 'Horizontal line',
        defaults: { color: '#e2e8f0', margin: 20 },
      },
    ],
  },
];

export const getSectionConfig = (type) => {
  for (const cat of SECTION_CATEGORIES) {
    const section = cat.sections.find((s) => s.type === type);
    if (section) return section;
  }
  return null;
};

export const getSectionDefaults = (type) => {
  const config = getSectionConfig(type);
  return config ? { ...config.defaults } : {};
};

export const getSectionLabel = (type) => {
  const config = getSectionConfig(type);
  return config ? `${config.icon} ${config.label}` : type;
};