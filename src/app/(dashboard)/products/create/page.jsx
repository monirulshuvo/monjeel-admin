"use client";
import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

import MediaLibraryModal from '@/components/media/MediaLibraryModal';
import ProductHeader from '@/components/product/ProductHeader';
import GeneralInfo from '@/components/product/GeneralInfo';
import ColorVariants from '@/components/product/ColorVariants';
import DescriptionEditor from '@/components/product/DescriptionEditor';
import CategorySelector from '@/components/product/CategorySelector';
import ThumbnailUpload from '@/components/product/ThumbnailUpload';
import GalleryUpload from '@/components/product/GalleryUpload';
import FormActions from '@/components/product/FormActions';
import { useProductData, useSubCategories } from '@/components/product/hooks/useProductData';

import { api } from '@/lib/api';
import usePermission from '@/hooks/usePermission';

export default function CreateProductPage() {
  const router = useRouter();
  const quillRef = useRef(null);
  const { can } = usePermission();

  useEffect(() => {
    if (!can('products:create')) {
      toast.error('You do not have permission to create products');
      router.push('/products');
    }
  }, [can, router]);

  const [productData, setProductData] = useState({
    name: '',
    slug: '',
    description: '',
    sku: '',
    regularPrice: '',
    salePrice: '',
    stockStatus: 'In Stock',
    thumbnail: '',
    status: 'Active',
    images: [],
    sizes: [],
    colors: [],
  });

  const [mainCategory, setMainCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [showColorVariants, setShowColorVariants] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [uploadType, setUploadType] = useState(null);
  const [currentVariantIndex, setCurrentVariantIndex] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);

  const { categories, sizes, colors } = useProductData();
  const subCategories = useSubCategories(mainCategory);

  const openMedia = (type, variantIndex = null) => {
    setUploadType(type);
    setCurrentVariantIndex(variantIndex);
    setIsLibraryOpen(true);
  };

  const closeMedia = () => {
    setIsLibraryOpen(false);
    setUploadType(null);
    setCurrentVariantIndex(null);
  };

  const handleImageSelect = (selectedImage) => {
    if (!selectedImage) return;

    switch (uploadType) {
      case 'quill':
        if (quillRef.current) {
          const quill = quillRef.current.getEditor();
          const range = quill.getSelection(true);
          quill.insertEmbed(range.index, 'image', selectedImage.url);
          quill.setSelection(range.index + 1, 0);
        }
        break;
      case 'thumbnail':
        setProductData(prev => ({ ...prev, thumbnail: selectedImage.url }));
        break;
      case 'variant':
        if (currentVariantIndex !== null) {
          setProductData(prev => ({
            ...prev,
            colors: prev.colors.map((c, i) =>
              i === currentVariantIndex ? { ...c, image: selectedImage.url } : c
            ),
          }));
        }
        break;
      case 'gallery':
        setProductData(prev => ({
          ...prev,
          images: [...prev.images, selectedImage.url],
        }));
        break;
    }

    closeMedia();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!can('products:create')) {
      return toast.error('You do not have permission to create products');
    }

    if (!productData.name.trim()) return toast.error('Product name is required');
    if (!productData.sku.trim()) return toast.error('SKU is required');
    if (!productData.regularPrice) return toast.error('Regular price is required');
    if (!productData.thumbnail) return toast.error('Product thumbnail is required');
    if (!mainCategory) return toast.error('Main category is required');

    if (showColorVariants) {
      for (let i = 0; i < productData.colors.length; i++) {
        if (!productData.colors[i].name) {
          return toast.error(`Color name is required for variant ${i + 1}`);
        }
      }
    }

    const payload = {
      ...productData,
      regularPrice: Number(productData.regularPrice),
      salePrice: productData.salePrice ? Number(productData.salePrice) : null,
      colors: showColorVariants ? productData.colors : [],
      mainCategory,
      subCategory: subCategory || null,
    };

    setSaveLoading(true);
    try {
      const result = await api.post('/products', payload);

      if (result.success) {
        toast.success('Product created successfully!');
        router.push('/products');
      } else {
        toast.error(result.message || 'Failed to create product');
      }
    } catch {
      toast.error('Connection error. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-fade transition-all duration-300">
      <ProductHeader title="Create Product" subtitle="Add a new product" />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        <div className="lg:col-span-2 flex flex-col gap-8">
          <GeneralInfo
            productData={productData}
            setProductData={setProductData}
            sizes={sizes}
            slugReadOnly={true}
          />
          <ColorVariants
            productData={productData}
            setProductData={setProductData}
            colors={colors}
            showColorVariants={showColorVariants}
            setShowColorVariants={setShowColorVariants}
            openMediaForVariant={(index) => openMedia('variant', index)}
          />
          <DescriptionEditor
            ref={quillRef}
            value={productData.description}
            onChange={(val) => setProductData(prev => ({ ...prev, description: val }))}
            imageHandler={() => openMedia('quill')}
          />
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6">
          <CategorySelector
            categories={categories}
            subCategories={subCategories}
            mainCategory={mainCategory}
            subCategory={subCategory}
            setMainCategory={setMainCategory}
            setSubCategory={setSubCategory}
          />
          <ThumbnailUpload
            thumbnail={productData.thumbnail}
            onSelect={() => openMedia('thumbnail')}
            onRemove={() => setProductData(prev => ({ ...prev, thumbnail: '' }))}
          />
          <GalleryUpload
            images={productData.images}
            onAdd={() => openMedia('gallery')}
            onRemove={(i) =>
              setProductData(prev => ({
                ...prev,
                images: prev.images.filter((_, idx) => idx !== i),
              }))
            }
          />
          <FormActions loading={saveLoading} mode="create" />
        </div>
      </form>

      <MediaLibraryModal
        isOpen={isLibraryOpen}
        onClose={closeMedia}
        onSelect={handleImageSelect}
      />
    </div>
  );
}