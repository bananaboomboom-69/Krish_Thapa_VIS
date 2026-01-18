import React from "react";
import react_image from "../assets/hero.jpg";

const products = [
  {
    id: 1,
    title: "Wireless Earbuds, IPX8",
    desc: "Organic Cotton, fairtrade certified",
    imgSrc: react_image,
    price: 89,
    rating: 4.5,
    reviews: 121,
  },
  {
    id: 2,
    title: "AirPods Max",
    desc: "A perfect balance of high-fidelity audio",
    imgSrc: react_image,
    price: 559,
    rating: 4.7,
    reviews: 98,
  },
  {
    id: 3,
    title: "Bose BT Earphones",
    desc: "Table with air purifier, stained veneer/black",
    imgSrc: react_image,
    price: 289,
    rating: 4.3,
    reviews: 76,
  },
  {
    id: 4,
    title: "VIVEFOX Headphones",
    desc: "Wired Stereo Headsets With Mic",
    imgSrc: react_image,
    price: 39,
    rating: 4.0,
    reviews: 210,
  },
  {
    id: 5,
    title: "JBL TUNE 600BTNC",
    desc: "Premium Bone Conduction Open Ear Bluetooth",
    imgSrc: react_image,
    price: 59,
    rating: 4.2,
    reviews: 121,
  },
  {
    id: 6,
    title: "TAGRY Bluetooth",
    desc: "256, 8 core GPU, 8 GB",
    imgSrc: react_image,
    price: 109,
    rating: 4.1,
    reviews: 44,
  },
  {
    id: 7,
    title: "Monster MNFLEX",
    desc: "Flex Active Noise Cancelling Bluetooth",
    imgSrc: react_image,
    price: 89.75,
    rating: 4.4,
    reviews: 88,
  },
  {
    id: 8,
    title: "Mpow CH6",
    desc: "Kids Headphones",
    imgSrc: react_image,
    price: 569,
    rating: 4.6,
    reviews: 33,
  },
];

const Star = ({ filled }) => (
  <svg
    className={`w-3 h-3 ${filled ? "text-emerald-400" : "text-slate-200"}`}
    viewBox="0 0 20 20"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.973a1 1 0 00.95.69h4.173c.969 0 1.371 1.24.588 1.81l-3.376 2.455a1 1 0 00-.364 1.118l1.286 3.973c.3.921-.755 1.688-1.54 1.118L10 15.347l-3.376 2.455c-.784.57-1.84-.197-1.54-1.118l1.286-3.973a1 1 0 00-.364-1.118L2.63 9.4c-.783-.57-.38-1.81.588-1.81h4.173a1 1 0 00.95-.69l1.286-3.973z" />
  </svg>
);

const ProductCard = ({ p }) => {
  const fullStars = Math.floor(p.rating);
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-transform duration-200 hover:-translate-y-1 overflow-hidden">
      <div className="relative bg-slate-50 flex items-center justify-center h-48">
        <button className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 flex items-center justify-center text-slate-700 hover:bg-white">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <img src={p.imgSrc} alt={p.title} className="max-h-40 object-contain p-4" />
      </div>

      <div className="p-4">
        <h4 className="text-sm font-medium text-slate-900">{p.title}</h4>
        <p className="text-xs text-slate-500 mt-1">{p.desc}</p>

        <div className="mt-3 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} filled={i < fullStars} />
              ))}
              <span className="text-xs text-slate-400 ml-2">({p.reviews})</span>
            </div>
            <div className="text-lg font-semibold text-slate-900 mt-1">${p.price.toFixed(2)}</div>
          </div>

          <button className="bg-white border border-slate-200 text-slate-800 px-3 py-1 rounded-full text-sm hover:bg-slate-50">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

const OurProducts = () => {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Products For You!</h2>
          <div className="text-sm text-slate-500">Top picks based on reviews & popularity</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} p={product} />
          ))}

          {/* CTA card */}
          <div className="col-span-1 sm:col-span-2 md:col-span-3 lg:col-span-1 flex items-center justify-center">
            <div className="w-full h-full rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center p-6">
              <div className="text-center">
                <div className="text-lg font-semibold mb-2">See more products</div>
                <p className="text-sm text-slate-500 mb-4">Explore our full catalog and grab the best deals.</p>
                <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
                  View All Products
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurProducts;