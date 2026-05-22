-- Rich blog posts with cover images (run in Supabase SQL Editor or via CLI)

update public.blog_posts set
  title = 'Understanding your daily calorie budget',
  excerpt = 'How to set a realistic kcal target and adjust it without burning out.',
  cover_image_url = 'https://images.unsplash.com/photo-1490645935967-10de6ba17061',
  content = 'Your calorie budget is the number of kilocalories you plan to eat each day to support weight loss, maintenance, or muscle gain. It is not a punishment—it is a planning tool.

**Start with a baseline:** Many active adults land between 1,800 and 2,400 kcal. If you are unsure, use 2,000 kcal for two weeks while logging honestly, then adjust by 100–150 kcal based on weekly scale and energy trends.

**Focus on protein and produce:** Chicken, fish, eggs, beans, and lentils help you stay full. Fill half the plate with vegetables when you can. Calories still matter, but food quality makes staying in budget easier.

**Weigh trends, not single days:** A high-calorie wedding or office lunch does not ruin a month. Look at your seven-day average in My Daktari and nudge portions the following week.

**When to get help:** If you feel dizzy, lose your cycle, or cannot recover between workouts, pause aggressive deficits and speak with a clinician or dietitian.',
  published_at = coalesce(published_at, now())
where slug = 'daily-calorie-budget';

update public.blog_posts set
  title = 'Portion sizes for common Kenyan meals',
  excerpt = 'Ugali, chapati, githeri, nyama choma—what typical servings look like in kcal.',
  cover_image_url = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1',
  content = 'Kenyan home cooking is nutritious and familiar. Most calories come from starch portions, cooking oil, and sugary drinks—not from sukuma wiki itself.

**Ugali:** A tennis-ball sized scoop is often 200–250 kcal. Restaurant portions can be double—split with vegetables or eat slowly and stop at comfortable fullness.

**Chapati:** One medium chapati is roughly 120–150 kcal. Two at breakfast plus tea with sugar can exceed 400 kcal before lunch.

**Githeri:** One cup (beans and maize) is often 250–350 kcal depending on maize ratio and added oil. A sensible lunch portion is one cup plus greens.

**Nyama choma:** Protein is valuable, but fatty cuts and shared platters add up. Budget 300–500 kcal for a modest serving with kachumbari, more if you add beer or soda.

**Practical habit:** Photograph your usual plate once per dish in My Daktari. You will learn your real portions faster than guessing from generic tables.',
  published_at = coalesce(published_at, now())
where slug = 'kenyan-meal-portions';

update public.blog_posts set
  title = 'Smart snacking when calories are tight',
  excerpt = 'Satisfying snacks between 150–300 kcal that fit a deficit.',
  cover_image_url = 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
  content = 'Snacks are not the enemy—they prevent evening overeating if you choose protein and fiber first.

**150–200 kcal options:** One boiled egg and a small orange. Plain yogurt (200 ml) with a pinch of cinnamon. A small handful of groundnuts (about 20 g).

**200–300 kcal options:** Tuna on two crispbreads. Leftover sukuma wiki with a slice of bread. A banana plus one tablespoon peanut butter.

**Drinks count:** A 500 ml sweet soda is often 200+ kcal. Water, unsweetened tea, or black coffee keep appetite steadier at zero kcal.

**Office and matatu traps:** Mandazi, crisps, and sweet chai stack quickly. Pack one planned snack so you are not buying whatever is available when hungry.

Log snacks the same day—you will see which ones keep you on track until dinner.',
  published_at = coalesce(published_at, now())
where slug = 'smart-snacking';

-- Additional posts: use migration 004_health_blogs.sql for full articles
