# Architecture

App Router routes in app/ compose domain components in features/. Site shell provides Arabic/English selection and layout. Design tokens in config/brand.ts are emitted as CSS variables. Generated raster assets are optimized to alpha WebP under public/assets.

Server APIs validate and persist inquiries, projects and files. D1 schema and migrations are tracked. Admin mutations check platform identity against the single enrolled owner in D1. Public requests never read private inquiries or private files. Writes check origin and validate inputs. Inquiry intake limits submissions and checks file signatures. Protected content is marked no-store/noindex.

Private initial site enrollment is an explicit owner action and must be disabled before public access. Contact channels are intentionally empty until supplied; the inquiry form works independently.
