-- Unique cover image per blog post (run in Supabase SQL Editor)

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1490645935967-10de6ba17061'
where slug = 'daily-calorie-budget';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1'
where slug = 'kenyan-meal-portions';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52'
where slug = 'smart-snacking';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1484727817374-40f77f9c0e42'
where slug = 'protein-on-a-budget';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0'
where slug = 'eating-out-nairobi';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe'
where slug = 'building-balanced-plate';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1556670213-1adba2a72fbc'
where slug = 'hydration-and-tea';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50e'
where slug = 'sustainable-weight-loss';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1540420773420-3366772f4999'
where slug = 'iron-and-energy-kenya';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1498837167922-ddd27525fac3'
where slug = 'blood-sugar-everyday';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666'
where slug = 'healthy-breakfast-kenya';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1511690745158-f978e9202592'
where slug = 'fibre-gut-health';

-- Clear known-broken Unsplash IDs
update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1556670213-1adba2a72fbc'
where cover_image_url like '%photo-1604329760661%'
   or cover_image_url like '%photo-1495474472287-4d489214ca8e%';

-- De-duplicate: same URL used for protein + iron (old migration)
update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1540420773420-3366772f4999'
where slug = 'iron-and-energy-kenya'
  and cover_image_url = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c';

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1484727817374-40f77f9c0e42'
where slug = 'protein-on-a-budget'
  and cover_image_url = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c';
