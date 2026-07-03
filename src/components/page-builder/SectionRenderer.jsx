"use client";

export default function SectionRenderer({ section, previewMode }) {
  const { type, data } = section;
  const mobile = previewMode === 'mobile';

  switch (type) {
    case 'hero':
      return <HeroPreview data={data} mobile={mobile} />;
    case 'features':
      return <FeaturesPreview data={data} mobile={mobile} />;
    case 'single-product':
      return <SingleProductPreview data={data} mobile={mobile} />;
    case 'product-grid':
      return <ProductGridPreview data={data} mobile={mobile} />;
    case 'cta':
      return <CtaPreview data={data} />;
    case 'testimonial':
      return <TestimonialPreview data={data} mobile={mobile} />;
    case 'faq':
      return <FaqPreview data={data} />;
    case 'social-proof':
      return <SocialProofPreview data={data} mobile={mobile} />;
    case 'pricing':
      return <PricingPreview data={data} mobile={mobile} />;
    case 'image-banner':
      return <ImageBannerPreview data={data} />;
    case 'text-block':
      return <TextBlockPreview data={data} />;
    case 'newsletter':
      return <NewsletterPreview data={data} />;
    case 'countdown':
      return <CountdownPreview data={data} />;
    case 'video':
      return <VideoPreview data={data} />;
    case 'spacer':
      return <div style={{ height: data.height || 40 }} className="bg-slate-50 flex items-center justify-center"><span className="text-[9px] text-slate-400">{data.height}px spacer</span></div>;
    case 'divider':
      return <div style={{ margin: `${data.margin || 20}px 0` }}><hr style={{ borderColor: data.color || '#e2e8f0' }} /></div>;
    default:
      return <div className="p-6 text-center text-sm text-slate-500">Unknown section: {type}</div>;
  }
}

// ─── Preview Components ──────────────────────────────────────────────────────

function HeroPreview({ data, mobile }) {
  return (
    <div
      className="relative flex items-center justify-center overflow-hidden"
      style={{
        backgroundColor: data.bgColor || '#0f172a',
        minHeight: data.height === 'large' ? 400 : data.height === 'medium' ? 300 : 200,
      }}
    >
      {data.image && (
        <>
          <img src={data.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${(data.overlayOpacity || 40) / 100})` }} />
        </>
      )}
      <div className="relative z-10 text-center px-6 py-12 max-w-2xl">
        <h1 className={`font-extrabold mb-3 ${mobile ? 'text-2xl' : 'text-4xl'}`} style={{ color: data.textColor || '#ffffff' }}>
          {data.title || 'Hero Title'}
        </h1>
        <p className="text-base mb-6 opacity-90" style={{ color: data.textColor || '#ffffff' }}>
          {data.subtitle || 'Subtitle text goes here'}
        </p>
        {data.buttonText && (
          <button className="bg-emerald-500 text-white font-bold text-sm px-8 py-3 rounded-xl">
            {data.buttonText}
          </button>
        )}
      </div>
    </div>
  );
}

function FeaturesPreview({ data, mobile }) {
  return (
    <div className="py-12 px-6" style={{ backgroundColor: data.bgColor }}>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-extrabold" style={{ color: data.textColor }}>{data.title}</h2>
        {data.subtitle && <p className="text-sm text-slate-500 mt-2">{data.subtitle}</p>}
      </div>
      <div className={`grid gap-6 ${mobile ? 'grid-cols-1' : `grid-cols-${data.columns || 3}`}`}>
        {(data.items || []).map((item, i) => (
          <div key={i} className="text-center p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
            <span className="text-3xl mb-3 block">{item.icon}</span>
            <h3 className="font-bold text-sm text-slate-900 mb-1">{item.title}</h3>
            <p className="text-xs text-slate-500">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SingleProductPreview({ data, mobile }) {
  const product = data.product;

  if (!product) {
    return (
      <div className="py-12 px-6 text-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl m-4">
        <span className="text-3xl mb-2 block">📦</span>
        <p className="text-sm font-bold text-slate-700">No product selected</p>
        <p className="text-xs text-slate-500 mt-1">Click "Edit" to select a product</p>
      </div>
    );
  }

  return (
    <div className="py-12 px-6" style={{ backgroundColor: data.bgColor }}>
      <div className={`flex gap-8 max-w-4xl mx-auto ${mobile ? 'flex-col' : data.imagePosition === 'right' ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className="flex-1">
          <div className="aspect-square bg-slate-100 rounded-2xl overflow-hidden">
            {product.thumbnail && <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover" />}
          </div>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-3">{product.name}</h2>
          {data.showPrice && (
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-2xl font-extrabold text-emerald-600">৳{product.salePrice || product.regularPrice}</span>
              {product.salePrice && <span className="text-base text-slate-400 line-through">৳{product.regularPrice}</span>}
            </div>
          )}
          {data.showDescription && product.description && (
            <p className="text-sm text-slate-600 mb-6 line-clamp-3" dangerouslySetInnerHTML={{ __html: product.description }} />
          )}
          {data.showButton && (
            <button className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-8 py-3 rounded-xl w-fit transition">
              {data.buttonText || 'Buy Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductGridPreview({ data, mobile }) {
  const products = data.products || [];

  return (
    <div className="py-12 px-6" style={{ backgroundColor: data.bgColor }}>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-extrabold text-slate-900">{data.title}</h2>
        {data.subtitle && <p className="text-sm text-slate-500 mt-2">{data.subtitle}</p>}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
          <span className="text-3xl mb-2 block">🛍️</span>
          <p className="text-sm text-slate-500">No products selected</p>
        </div>
      ) : (
        <div className={`grid gap-4 ${mobile ? 'grid-cols-2' : `grid-cols-${data.columns || 4}`}`}>
          {products.slice(0, data.maxProducts || 8).map((product, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
              <div className="aspect-square bg-slate-100">
                {product.thumbnail && <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover" />}
              </div>
              <div className="p-3">
                <h3 className="text-xs font-bold text-slate-900 line-clamp-2">{product.name}</h3>
                {data.showPrice && (
                  <p className="text-sm font-bold text-emerald-600 mt-1">৳{product.salePrice || product.regularPrice}</p>
                )}
                {data.showButton && (
                  <button className="w-full mt-2 bg-slate-900 text-white text-[10px] font-bold py-2 rounded-lg">
                    {data.buttonText || 'Add to Cart'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CtaPreview({ data }) {
  return (
    <div className="py-16 px-6 text-center" style={{ backgroundColor: data.bgColor }}>
      <h2 className="text-3xl font-extrabold mb-3" style={{ color: data.textColor }}>{data.title}</h2>
      <p className="text-base mb-6 opacity-90" style={{ color: data.textColor }}>{data.subtitle}</p>
      <button className="bg-white text-slate-900 font-bold text-sm px-8 py-3 rounded-xl shadow-lg">{data.buttonText}</button>
    </div>
  );
}

function TestimonialPreview({ data, mobile }) {
  return (
    <div className="py-12 px-6" style={{ backgroundColor: data.bgColor }}>
      <h2 className="text-2xl font-extrabold text-slate-900 text-center mb-8">{data.title}</h2>
      <div className={`grid gap-4 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {(data.items || []).map((item, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <span key={s} className={`text-xs ${s <= (item.rating || 5) ? 'text-amber-400' : 'text-slate-200'}`}>★</span>
              ))}
            </div>
            <p className="text-sm text-slate-700 mb-4 italic">"{item.text}"</p>
            <p className="text-xs font-bold text-slate-900">{item.name}</p>
            {item.designation && <p className="text-[10px] text-slate-500">{item.designation}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqPreview({ data }) {
  return (
    <div className="py-12 px-6" style={{ backgroundColor: data.bgColor }}>
      <h2 className="text-2xl font-extrabold text-slate-900 text-center mb-8">{data.title}</h2>
      <div className="max-w-2xl mx-auto space-y-3">
        {(data.items || []).map((item, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-4">
            <h3 className="text-sm font-bold text-slate-900">{item.question}</h3>
            <p className="text-xs text-slate-600 mt-2">{item.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SocialProofPreview({ data, mobile }) {
  return (
    <div className="py-12 px-6" style={{ backgroundColor: data.bgColor }}>
      <div className={`grid gap-6 ${mobile ? 'grid-cols-2' : 'grid-cols-4'} max-w-4xl mx-auto`}>
        {(data.items || []).map((item, i) => (
          <div key={i} className="text-center">
            <p className="text-3xl font-extrabold" style={{ color: data.textColor }}>{item.number}</p>
            <p className="text-xs mt-1 opacity-80" style={{ color: data.textColor }}>{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PricingPreview({ data, mobile }) {
  return (
    <div className="py-12 px-6" style={{ backgroundColor: data.bgColor }}>
      <h2 className="text-2xl font-extrabold text-slate-900 text-center mb-8">{data.title}</h2>
      <div className={`grid gap-4 ${mobile ? 'grid-cols-1' : 'grid-cols-3'} max-w-4xl mx-auto`}>
        {(data.plans || []).map((plan, i) => (
          <div key={i} className={`p-6 rounded-2xl border-2 ${plan.highlighted ? 'border-emerald-500 shadow-xl bg-white' : 'border-slate-200 bg-white'}`}>
            <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mt-2 mb-4">
              <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
              <span className="text-sm text-slate-500">{plan.period}</span>
            </div>
            <ul className="space-y-2 mb-6">
              {(plan.features || []).map((f, j) => (
                <li key={j} className="text-xs text-slate-600 flex items-center gap-2">
                  <span className="text-emerald-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <button className={`w-full py-2.5 rounded-xl font-bold text-sm ${plan.highlighted ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700'}`}>
              {plan.buttonText}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ImageBannerPreview({ data }) {
  if (!data.image) return <div className="h-32 bg-slate-100 flex items-center justify-center rounded-xl m-4"><span className="text-slate-400 text-sm">No image</span></div>;
  return <img src={data.image} alt={data.alt || ''} className="w-full" style={{ borderRadius: data.borderRadius || 0 }} />;
}

function TextBlockPreview({ data }) {
  return (
    <div className="py-8 px-6" style={{ backgroundColor: data.bgColor, textAlign: data.alignment }}>
      <div style={{ maxWidth: data.maxWidth || '800px', margin: '0 auto' }}>
        {data.title && <h2 className="text-xl font-extrabold mb-3" style={{ color: data.textColor }}>{data.title}</h2>}
        {data.content && <p className="text-sm leading-relaxed" style={{ color: data.textColor }}>{data.content}</p>}
      </div>
    </div>
  );
}

function NewsletterPreview({ data }) {
  return (
    <div className="py-12 px-6 text-center" style={{ backgroundColor: data.bgColor }}>
      <h2 className="text-2xl font-extrabold mb-2" style={{ color: data.textColor }}>{data.title}</h2>
      <p className="text-sm mb-6 opacity-80" style={{ color: data.textColor }}>{data.subtitle}</p>
      <div className="flex gap-2 max-w-md mx-auto">
        <input type="email" placeholder="Enter your email" className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm" />
        <button className="bg-emerald-500 text-white font-bold text-sm px-6 py-3 rounded-xl">{data.buttonText}</button>
      </div>
    </div>
  );
}

function CountdownPreview({ data }) {
  return (
    <div className="py-8 px-6 text-center" style={{ backgroundColor: data.bgColor }}>
      <h2 className="text-xl font-extrabold mb-4" style={{ color: data.textColor }}>{data.title}</h2>
      <div className="flex justify-center gap-4">
        {['Days', 'Hours', 'Min', 'Sec'].map((label) => (
          <div key={label} className="bg-white/20 backdrop-blur px-4 py-3 rounded-xl">
            <p className="text-2xl font-extrabold" style={{ color: data.textColor }}>00</p>
            <p className="text-[10px] opacity-80" style={{ color: data.textColor }}>{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function VideoPreview({ data }) {
  return (
    <div className="py-8 px-6" style={{ backgroundColor: data.bgColor }}>
      {data.title && <h2 className="text-xl font-extrabold text-white text-center mb-4">{data.title}</h2>}
      <div className="aspect-video bg-slate-800 rounded-xl flex items-center justify-center max-w-3xl mx-auto">
        {data.url ? (
          <p className="text-white text-sm">🎬 Video: {data.url}</p>
        ) : (
          <p className="text-slate-500 text-sm">No video URL</p>
        )}
      </div>
    </div>
  );
}