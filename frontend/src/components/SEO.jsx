// FILE: frontend/src/components/SEO.jsx
import { Helmet } from "react-helmet-async";

const SEO = ({ 
  title, 
  description, 
  keywords, 
  image, 
  url, 
  type = "website",
  productData = null 
}) => {
  const siteName = "Regal Choice";
  const defaultTitle = "Regal Choice | Premium Clothing Brand";
  const defaultDesc = "Shop premium oversized t-shirts, trousers, and tailored goods at Regal Choice.";
  const defaultImg = "https://res.cloudinary.com/vjb5idb5/image/upload/v1785523131/regal-choice/dg6nlbsvscz2onczwwyv.jpg";
  const domain = "https://www.regalchoice.fashion";

  const seoTitle = title ? `${title} | ${siteName}` : defaultTitle;
  const seoDesc = description || defaultDesc;
  const seoImg = image || defaultImg;
  const seoUrl = url ? `${domain}${url}` : domain;

  const productSchema = productData ? {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": productData.name,
    "image": productData.images,
    "description": productData.description,
    "sku": productData.sku || productData._id,
    "brand": { "@type": "Brand", "name": "Regal Choice" },
    "offers": {
      "@type": "Offer",
      "url": seoUrl,
      "priceCurrency": "INR",
      "price": productData.price,
      "availability": productData.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "itemCondition": "https://schema.org/NewCondition"
    }
  } : null;

  return (
    <Helmet>
      <title>{seoTitle}</title>
      <meta name="description" content={seoDesc} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={seoUrl} />

      <meta property="og:type" content={type} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDesc} />
      <meta property="og:image" content={seoImg} />
      <meta property="og:url" content={seoUrl} />
      <meta property="og:site_name" content={siteName} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDesc} />
      <meta name="twitter:image" content={seoImg} />

      {productSchema && (
        <script type="application/ld+json">
          {JSON.stringify(productSchema)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;