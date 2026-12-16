-- Starter data: plans, categories, vehicles, and sample sellers/products for testing.
-- Ids match src/lib/sample.ts. Remove the sample sellers before launch:
--   delete from public.sellers where id in ('al-noor', 'ajman-hub', 'desert-tech');

insert into public.seller_plans (id, name, monthly_fee_aed, commission_pct, product_limit, features, sort) values
  ('starter', 'Starter', 99, 12, 100, '{"Web + app dashboard"}', 1),
  ('growth', 'Growth', 249, 10, 1000, '{"Bulk upload","Installation bookings"}', 2),
  ('pro', 'Pro', 499, 8, null, '{"Featured listings","API access"}', 3);

insert into public.categories (slug, name, icon, sort) values
  ('interior', 'Interior', 'interior', 1), ('electronics', 'Electronics', 'electronics', 2),
  ('lighting', 'Lighting', 'lighting', 3), ('car-care', 'Car care', 'care', 4),
  ('exterior', 'Exterior', 'exterior', 5), ('maintenance', 'Maintenance', 'maintenance', 6);

insert into public.vehicle_makes (id, name, sort) values
  ('toyota', 'Toyota', 1), ('nissan', 'Nissan', 2), ('lexus', 'Lexus', 3),
  ('mitsubishi', 'Mitsubishi', 4), ('hyundai', 'Hyundai', 5), ('kia', 'Kia', 6);

insert into public.vehicle_models (id, make_id, name) values
  ('toyota-land-cruiser', 'toyota', 'Land Cruiser'), ('toyota-prado', 'toyota', 'Prado'),
  ('toyota-hilux', 'toyota', 'Hilux'), ('toyota-camry', 'toyota', 'Camry'),
  ('nissan-patrol', 'nissan', 'Patrol'), ('nissan-sunny', 'nissan', 'Sunny'),
  ('lexus-lx', 'lexus', 'LX'), ('mitsubishi-pajero', 'mitsubishi', 'Pajero'),
  ('hyundai-tucson', 'hyundai', 'Tucson'), ('kia-sportage', 'kia', 'Sportage');

-- every model × years 2018–2026 × its engine/trim variants (id = model-year-variantIndex)
insert into public.vehicles (id, model_id, year, variant)
select v.model_id || '-' || y || '-' || (v.ord - 1), v.model_id, y, v.variant
from (values
  ('toyota-land-cruiser', 1, '3.5L V6 twin-turbo · GXR'), ('toyota-land-cruiser', 2, '3.3L V6 diesel · VX'),
  ('toyota-prado', 1, '4.0L V6 · VXR'), ('toyota-prado', 2, '2.7L · TXL'),
  ('toyota-hilux', 1, '2.7L · GLX'), ('toyota-hilux', 2, '4.0L V6 · Adventure'),
  ('toyota-camry', 1, '2.5L · SE'), ('toyota-camry', 2, '3.5L V6 · Grande'),
  ('nissan-patrol', 1, '4.0L V6 · SE'), ('nissan-patrol', 2, '5.6L V8 · LE Platinum'),
  ('nissan-sunny', 1, '1.6L · SV'), ('lexus-lx', 1, '3.5L V6 twin-turbo · LX600'),
  ('mitsubishi-pajero', 1, '3.8L V6 · GLS'), ('hyundai-tucson', 1, '2.5L · GL'), ('kia-sportage', 1, '2.5L · EX')
) as v(model_id, ord, variant)
cross join generate_series(2018, 2026) y;

insert into public.sellers (id, name, emirate, initials, status, plan_id, rating, offers_installation) values
  ('al-noor', 'Al Noor Car Accessories', 'Sharjah', 'AN', 'active', 'growth', 4.8, true),
  ('ajman-hub', 'Ajman Car Hub', 'Ajman', 'AH', 'active', 'starter', 4.5, false),
  ('desert-tech', 'Desert Auto Tech', 'Dubai', 'DT', 'active', 'growth', 4.6, true);

insert into public.products (id, seller_id, category_slug, subcategory, name, sku, description, price_aed, compare_at_aed, install_aed, stock, universal_fit, status, rating, review_count) values
  ('dash-cam-4k', 'al-noor', 'electronics', 'Dash cams', '4K front & rear dash cam with Wi‑Fi and GPS', 'DC-4K-210', 'Records front and rear in 4K + 1080p, parking mode, phone app over Wi‑Fi. Hidden wiring available with installation.', 459, 549, 75, 24, false, 'active', 4.8, 126),
  ('android-screen-123', 'desert-tech', 'electronics', 'Screens', '12.3" Android screen with wireless CarPlay', 'AS-123-PR', 'Factory-look frame, keeps steering controls and the reversing camera. Fitting takes about 2 hours.', 1250, null, 150, 5, false, 'active', 4.6, 58),
  ('parking-sensors', 'al-noor', 'electronics', 'Sensors', 'Rear parking sensors, 4 pcs', 'PS-4-BLK', 'Colour-matched sensors with beeper and LED distance display.', 189, null, 60, 31, true, 'active', 4.7, 89),
  ('usb-c-charger', 'ajman-hub', 'electronics', 'Chargers', '65W dual USB‑C car charger', 'CH-65-DUO', 'Fast-charges a laptop and phone together from the 12V socket.', 79, null, null, 80, true, 'active', 4.5, 212),
  ('floor-mats-7d', 'ajman-hub', 'interior', 'Floor mats', '7D custom floor mats, black', 'FM-7D-LC22', 'Laser-measured, raised edges, waterproof. Full set for 3 rows.', 349, null, null, 11, false, 'active', 4.7, 64),
  ('seat-covers-beige', 'al-noor', 'interior', 'Seat covers', 'Leather seat covers, beige', 'SC-LTH-BG', 'Airbag-safe stitching, heat-resistant leather for UAE summers.', 420, null, 50, 9, false, 'active', 4.6, 37),
  ('sunshade-front', 'al-noor', 'interior', 'Sunshades', 'Front windscreen sunshade', 'SS-LC-01', 'Reflective, folds into a pouch. Cuts dashboard heat in parked cars.', 69, null, null, 0, false, 'active', 4.4, 140),
  ('led-fog', 'al-noor', 'lighting', 'Fog lights', 'LED fog lights, pair', 'LT-FOG-H11', 'H11 fitting, 6000K white, plug and play.', 130, null, 40, 18, false, 'active', 4.5, 51),
  ('ceramic-kit', 'al-noor', 'car-care', 'Coatings', 'Ceramic coating kit 50 ml', 'CC-CER-50', '9H ceramic coating with applicator and microfiber cloths. Lasts up to 2 years.', 189, null, null, 42, true, 'active', 4.8, 96),
  ('microfiber-pack', 'ajman-hub', 'car-care', 'Cloths', 'Microfiber towel pack, 10 pcs', 'MF-10', '400 GSM, scratch-free drying and polishing.', 45, null, null, 3, true, 'active', 4.6, 301);

-- verified fitment, same ranges as the sample catalogue
insert into public.product_fitments (product_id, vehicle_id, verified)
select f.product_id, v.id, true
from (values
  ('dash-cam-4k', array['toyota-land-cruiser', 'toyota-prado', 'nissan-patrol', 'lexus-lx'], 2016, 2026),
  ('android-screen-123', array['toyota-land-cruiser', 'toyota-prado'], 2018, 2024),
  ('floor-mats-7d', array['toyota-land-cruiser'], 2022, 2026),
  ('seat-covers-beige', array['toyota-land-cruiser', 'nissan-patrol'], 2019, 2026),
  ('sunshade-front', array['toyota-land-cruiser'], 2008, 2026),
  ('led-fog', array['toyota-land-cruiser', 'toyota-prado', 'toyota-camry', 'nissan-patrol'], 2018, 2026)
) as f(product_id, model_ids, y_from, y_to)
join public.vehicles v on v.model_id = any (f.model_ids) and v.year between f.y_from and f.y_to;
