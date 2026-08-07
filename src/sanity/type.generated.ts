export declare const internalGroqTypeReferenceTo: unique symbol;

export type Post_page = {
  _id: string;
  _type: "post_page";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  relatedHeading: string;
  readMore: string;
  prev: string;
  next: string;
};

export type PostReference = {
  _ref: string;
  _type: "reference";
  _weak?: boolean;
  [internalGroqTypeReferenceTo]?: "post";
};

export type Blog_page = {
  _id: string;
  _type: "blog_page";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  heroHeading: string;
  listHeading: string;
  featured: PostReference;
  featuredCta: string;
  allPosts: string;
  readMore: string;
  loadMore: string;
};

export type SanityImageAssetReference = {
  _ref: string;
  _type: "reference";
  _weak?: boolean;
  [internalGroqTypeReferenceTo]?: "sanity.imageAsset";
};

export type Metadata = {
  _id: string;
  _type: "metadata";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  title: string;
  description: string;
  ogImage: {
    asset?: SanityImageAssetReference;
    media?: unknown;
    hotspot?: SanityImageHotspot;
    crop?: SanityImageCrop;
    _type: "image";
  };
};

export type SanityImageCrop = {
  _type: "sanity.imageCrop";
  top: number;
  bottom: number;
  left: number;
  right: number;
};

export type SanityImageHotspot = {
  _type: "sanity.imageHotspot";
  x: number;
  y: number;
  height: number;
  width: number;
};

export type Footer = {
  _id: string;
  _type: "footer";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  columns: Array<{
    title: string;
    links: Array<
      {
        _key: string;
      } & Link
    >;
    _type: "column";
    _key: string;
  }>;
  copyright: string;
  sodaLine?: string;
};

export type Header = {
  _id: string;
  _type: "header";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  links: Array<
    {
      _key: string;
    } & Link
  >;
  cta?: Link;
};

export type Link = {
  _type: "link";
  label: string;
  href: string;
};

export type Author = {
  _id: string;
  _type: "author";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  name: string;
};

export type Category = {
  _id: string;
  _type: "category";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  title: string;
  slug: Slug;
};

export type Slug = {
  _type: "slug";
  current: string;
  source?: string;
};

export type CategoryReference = {
  _ref: string;
  _type: "reference";
  _weak?: boolean;
  [internalGroqTypeReferenceTo]?: "category";
};

export type AuthorReference = {
  _ref: string;
  _type: "reference";
  _weak?: boolean;
  [internalGroqTypeReferenceTo]?: "author";
};

export type Post = {
  _id: string;
  _type: "post";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  title: string;
  slug: Slug;
  cover?: {
    asset?: SanityImageAssetReference;
    media?: unknown;
    hotspot?: SanityImageHotspot;
    crop?: SanityImageCrop;
    _type: "image";
  };
  date: string;
  summary: string;
  categories: Array<
    {
      _key: string;
    } & CategoryReference
  >;
  authors: Array<
    {
      _key: string;
    } & AuthorReference
  >;
  body?: Array<
    | {
        children?: Array<{
          marks?: Array<string>;
          text?: string;
          _type: "span";
          _key: string;
        }>;
        style?: "normal" | "h2";
        listItem?: "bullet";
        markDefs?: Array<{
          href: string;
          _type: "link";
          _key: string;
        }>;
        level?: number;
        _type: "block";
        _key: string;
      }
    | {
        asset?: SanityImageAssetReference;
        media?: unknown;
        hotspot?: SanityImageHotspot;
        crop?: SanityImageCrop;
        _type: "image";
        _key: string;
      }
    | {
        quote: string;
        attribution: string;
        role?: string;
        _type: "quote";
        _key: string;
      }
  >;
};

export type SanityImagePaletteSwatch = {
  _type: "sanity.imagePaletteSwatch";
  background?: string;
  foreground?: string;
  population?: number;
  title?: string;
};

export type SanityImagePalette = {
  _type: "sanity.imagePalette";
  darkMuted?: SanityImagePaletteSwatch;
  lightVibrant?: SanityImagePaletteSwatch;
  darkVibrant?: SanityImagePaletteSwatch;
  vibrant?: SanityImagePaletteSwatch;
  dominant?: SanityImagePaletteSwatch;
  lightMuted?: SanityImagePaletteSwatch;
  muted?: SanityImagePaletteSwatch;
};

export type SanityImageDimensions = {
  _type: "sanity.imageDimensions";
  height: number;
  width: number;
  aspectRatio: number;
};

export type SanityImageMetadata = {
  _type: "sanity.imageMetadata";
  location?: Geopoint;
  dimensions?: SanityImageDimensions;
  palette?: SanityImagePalette;
  lqip?: string;
  blurHash?: string;
  thumbHash?: string;
  hasAlpha?: boolean;
  isOpaque?: boolean;
};

export type SanityFileAsset = {
  _id: string;
  _type: "sanity.fileAsset";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  originalFilename?: string;
  label?: string;
  title?: string;
  description?: string;
  altText?: string;
  sha1hash: string;
  extension: string;
  mimeType: string;
  size: number;
  assetId: string;
  uploadId?: string;
  path: string;
  url: string;
  source?: SanityAssetSourceData;
};

export type SanityAssetSourceData = {
  _type: "sanity.assetSourceData";
  name?: string;
  id?: string;
  url?: string;
};

export type SanityImageAsset = {
  _id: string;
  _type: "sanity.imageAsset";
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
  originalFilename?: string;
  label?: string;
  title?: string;
  description?: string;
  altText?: string;
  sha1hash: string;
  extension: string;
  mimeType: string;
  size: number;
  assetId: string;
  uploadId?: string;
  path: string;
  url: string;
  metadata?: SanityImageMetadata;
  source?: SanityAssetSourceData;
};

export type Geopoint = {
  _type: "geopoint";
  lat?: number;
  lng?: number;
  alt?: number;
};

export type AllSanitySchemaTypes =
  | Post_page
  | PostReference
  | Blog_page
  | SanityImageAssetReference
  | Metadata
  | SanityImageCrop
  | SanityImageHotspot
  | Footer
  | Header
  | Link
  | Author
  | Category
  | Slug
  | CategoryReference
  | AuthorReference
  | Post
  | SanityImagePaletteSwatch
  | SanityImagePalette
  | SanityImageDimensions
  | SanityImageMetadata
  | SanityFileAsset
  | SanityAssetSourceData
  | SanityImageAsset
  | Geopoint;

export type BLOG_QUERY_RESULT = {
  blog: {
    heroHeading: string;
    listHeading: string;
    featuredCta: string;
    allPosts: string;
    readMore: string;
    loadMore: string;
    featured: {
      _id: string;
      title: string;
      slug: string;
      cover: {
        asset: {
          url: string;
          metadata: {
            dimensions: SanityImageDimensions | null;
            lqip: string | null;
          } | null;
        } | null;
      } | null;
      date: string;
      summary: string;
      categories: Array<{
        title: string;
        slug: string;
      }>;
    };
  } | null;
  posts: Array<{
    _id: string;
    title: string;
    slug: string;
    cover: {
      asset: {
        url: string;
        metadata: {
          dimensions: SanityImageDimensions | null;
          lqip: string | null;
        } | null;
      } | null;
    } | null;
    date: string;
    summary: string;
    categories: Array<{
      title: string;
      slug: string;
    }>;
  }>;
  categories: Array<{
    title: string;
    slug: string;
  }>;
};

export type POST_QUERY_RESULT = {
  _id: string;
  title: string;
  slug: string;
  date: string;
  summary: string;
  cover: {
    asset: {
      url: string;
      metadata: {
        dimensions: SanityImageDimensions | null;
        lqip: string | null;
      } | null;
    } | null;
  } | null;
  categories: Array<{
    title: string;
    slug: string;
  }>;
  authors: Array<{
    name: string;
  }>;
  body: Array<
    | {
        children?: Array<{
          marks?: Array<string>;
          text?: string;
          _type: "span";
          _key: string;
        }>;
        style?: "h2" | "normal";
        listItem?: "bullet";
        markDefs: Array<{
          href: string;
          _type: "link";
          _key: string;
        }> | null;
        level?: number;
        _type: "block";
        _key: string;
      }
    | {
        asset: {
          url: string;
          metadata: {
            dimensions: SanityImageDimensions | null;
            lqip: string | null;
          } | null;
        } | null;
        media?: unknown;
        hotspot?: SanityImageHotspot;
        crop?: SanityImageCrop;
        _type: "image";
        _key: string;
        markDefs: null;
      }
    | {
        quote: string;
        attribution: string;
        role?: string;
        _type: "quote";
        _key: string;
        markDefs: null;
      }
  > | null;
  prev: {
    title: string;
    slug: string;
  } | null;
  next: {
    title: string;
    slug: string;
  } | null;
  related: Array<{
    _id: string;
    title: string;
    slug: string;
    cover: {
      asset: {
        url: string;
        metadata: {
          dimensions: SanityImageDimensions | null;
          lqip: string | null;
        } | null;
      } | null;
    } | null;
    date: string;
    summary: string;
    categories: Array<{
      title: string;
      slug: string;
    }>;
  }>;
  page: {
    relatedHeading: string;
    readMore: string;
    prev: string;
    next: string;
  } | null;
} | null;

export type CHROME_QUERY_RESULT = {
  header: {
    links: Array<
      {
        _key: string;
      } & Link
    >;
    cta: Link | null;
  } | null;
  footer: {
    columns: Array<{
      title: string;
      links: Array<
        {
          _key: string;
        } & Link
      >;
      _type: "column";
      _key: string;
    }>;
    copyright: string;
    sodaLine: string | null;
  } | null;
  metadata: {
    title: string;
    description: string;
    ogImage: {
      asset: {
        url: string;
        metadata: {
          dimensions: SanityImageDimensions | null;
          lqip: string | null;
        } | null;
      } | null;
    };
  } | null;
};

export type SLUGS_QUERY_RESULT = Array<string>;

import "@sanity/client";
declare module "@sanity/client" {
  interface SanityQueries {
    '{\n  "blog": *[_type == "blog_page"][0]{\n    heroHeading,\n    listHeading,\n    featuredCta,\n    allPosts,\n    readMore,\n    loadMore,\n    "featured": coalesce(\n      featured->{\n  _id,\n  title,\n  "slug": slug.current,\n  cover{asset->{url, metadata{dimensions, lqip}}},\n  date,\n  summary,\n  categories[defined(@->)]->{title, "slug": slug.current}\n},\n      *[_type == "post"] | order(date desc)[0]{\n  _id,\n  title,\n  "slug": slug.current,\n  cover{asset->{url, metadata{dimensions, lqip}}},\n  date,\n  summary,\n  categories[defined(@->)]->{title, "slug": slug.current}\n}\n    )\n  },\n  "posts": *[_type == "post"] | order(date desc){\n  _id,\n  title,\n  "slug": slug.current,\n  cover{asset->{url, metadata{dimensions, lqip}}},\n  date,\n  summary,\n  categories[defined(@->)]->{title, "slug": slug.current}\n},\n  "categories": *[_type == "category"] | order(title asc){title, "slug": slug.current}\n}': BLOG_QUERY_RESULT;
    '*[_type == "post" && slug.current == $slug][0]{\n  _id,\n  title,\n  "slug": slug.current,\n  date,\n  summary,\n  cover{asset->{url, metadata{dimensions, lqip}}},\n  categories[defined(@->)]->{title, "slug": slug.current},\n  authors[defined(@->)]->{name},\n  body[]{\n    ...,\n    _type == "image" => {asset->{url, metadata{dimensions, lqip}}},\n    markDefs[]{...}\n  },\n  "prev": *[_type == "post" && (date < ^.date || (date == ^.date && _id < ^._id))]\n    | order(date desc, _id desc)[0]{title, "slug": slug.current},\n  "next": *[_type == "post" && (date > ^.date || (date == ^.date && _id > ^._id))]\n    | order(date asc, _id asc)[0]{title, "slug": slug.current},\n  "related": array::unique([\n    ...*[_type == "post" && _id != ^._id\n        && count(categories[@._ref in ^.^.categories[]._ref]) > 0]\n      | order(date desc)[0...3]{\n  _id,\n  title,\n  "slug": slug.current,\n  cover{asset->{url, metadata{dimensions, lqip}}},\n  date,\n  summary,\n  categories[defined(@->)]->{title, "slug": slug.current}\n},\n    ...*[_type == "post" && _id != ^._id]\n      | order(date desc)[0...3]{\n  _id,\n  title,\n  "slug": slug.current,\n  cover{asset->{url, metadata{dimensions, lqip}}},\n  date,\n  summary,\n  categories[defined(@->)]->{title, "slug": slug.current}\n}\n  ])[0...3],\n  "page": *[_type == "post_page"][0]{\n    relatedHeading,\n    readMore,\n    prev,\n    next\n  }\n}': POST_QUERY_RESULT;
    '{\n  "header": *[_type == "header"][0]{links, cta},\n  "footer": *[_type == "footer"][0]{columns, copyright, sodaLine},\n  "metadata": *[_type == "metadata"][0]{title, description, ogImage{asset->{url, metadata{dimensions, lqip}}}}\n}': CHROME_QUERY_RESULT;
    '*[_type == "post" && defined(slug.current)].slug.current': SLUGS_QUERY_RESULT;
  }
}
