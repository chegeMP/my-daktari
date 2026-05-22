-- Optional: run in Supabase SQL Editor to add blog cover images
update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&q=80'
where slug = 'daily-calorie-budget' and cover_image_url is null;

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80'
where slug = 'kenyan-meal-portions' and cover_image_url is null;

update public.blog_posts set cover_image_url = 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80'
where slug = 'smart-snacking' and cover_image_url is null;
