import { choices } from "@/lib/options";
import { catalogue } from "@/lib/shop";
import { AddToBag } from "@/components/add-to-bag";
import { DesignStudy } from "@/components/design-study";
import { PairSuggestion } from "@/components/pair-suggestion";
import type { Metadata } from "next";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import Image from "next/image";

import { featurePhotos } from "@/data/feature-photos";

import { notFound } from "next/navigation";

import { ViewTransition } from "react";

import { CompareButton } from "@/components/compare-button";

import { ProductGallery } from "@/components/product-gallery";

import { SpecSheet } from "@/components/spec-sheet";

import { findCategory, formatPrice } from "@/data/products";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const id = (await params).id;
  const items = await catalogue();
  const product = items.find((p) => p.id === id);

  return product
    ? { title: product.name, description: product.description }
    : {
        title: "Product not found",
        description:
          "This product is unavailable in the Electronicals catalogue.",
      };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const id = (await params).id;
  const items = await catalogue();
  const product = items.find((p) => p.id === id);

  if (!product) notFound();

  const photo = featurePhotos[product.id];

  const category = findCategory(product.category);

  return (
    <ViewTransition enter="page-in">
      <div className="shell inner-page detail-page">
        <Link
          href={"/products?category=" + category.id}
          className="button button-outline detail-back"
        >
          <ArrowLeft size={17} aria-hidden="true" /> Back to{" "}
          {category.label.toLowerCase()}
        </Link>

        <ProductGallery
          image={product.image}
          id={product.id}
          name={product.name}
          views={product.views ?? []}
          action={
            <div className="shop-tools">
              <AddToBag slug={product.id} />
              <CompareButton id={product.id} name={product.name} prominent />
            </div>
          }
        >
          <h1>{product.name}</h1>

          <p className="heading-description">{product.description}</p>

          <div className="detail-price">
            <span className="price">{formatPrice(product.price)}</span>
          </div>

          <div className="device-options">
            {(["chip", "memory", "storage"] as const).map((key) => {
              const spec = product.specs[key];

              if (!spec) return null;

              const options = choices(spec);
              if (options.length < 2) return null;

              return (
                <fieldset className="variant-buttons" key={key}>
                  <legend>
                    {key === "chip"
                      ? "Processor"
                      : key === "memory"
                        ? "RAM"
                        : "Storage"}
                  </legend>
                  {options.map((value, index) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name={key}
                        form={"bag-" + product.id}
                        value={value}
                        defaultChecked={index === 0}
                      />
                      <span>{/^\d+$/.test(value) ? value + " GB" : value}</span>
                    </label>
                  ))}
                </fieldset>
              );
            })}
          </div>
        </ProductGallery>
        <PairSuggestion device={product} items={items} />
        <SpecSheet product={product} />
        {(product.category === "phones" || product.category === "laptops") && (
          <DesignStudy laptop={product.category === "laptops"} />
        )}

        {photo && (
          <figure className="phone-story">
            <p>{photo.line}</p>
            <Image
              src={photo.src}
              alt={product.name}
              width={photo.width}
              height={photo.height}
              sizes="(max-width:650px) 90vw, 590px"
            />
          </figure>
        )}
      </div>
    </ViewTransition>
  );
}
