-- Full health & nutrition articles for My Daktari (run in Supabase SQL Editor)
-- Fixes swapped content/cover columns from migration 003 inserts

-- ---------------------------------------------------------------------------
-- 1. Daily calorie budget
-- ---------------------------------------------------------------------------
update public.blog_posts set
  title = 'Understanding your daily calorie budget',
  excerpt = 'How to set a realistic calorie target, adjust safely, and stay consistent without burnout.',
  cover_image_url = 'https://images.unsplash.com/photo-1490645935967-10de6ba17061',
  content = $body$
*This article is for general education only—not personal medical advice. Talk to a clinician or registered dietitian for individual targets.*

## Why calories still matter

A calorie (kilocalorie, kcal) is a unit of energy. Your body uses that energy for breathing, walking, digesting food, and exercise. Eating more energy than you use over weeks tends to add weight; eating less tends to reduce it. Quality of food matters for health, but **portion size and frequency** are the main levers most people can track day to day.

## Finding a starting budget

For many Kenyan adults who are moderately active:

- **Maintenance:** often roughly 2,000–2,600 kcal/day depending on sex, size, and activity
- **Gradual fat loss:** often 300–500 kcal below maintenance
- **Muscle gain:** small surplus (200–300 kcal) with enough protein and training

If you are unsure, log everything honestly for 14 days in My Daktari, note your average intake and weekly weight trend, then adjust by **100–150 kcal** at a time. Large cuts increase hunger, poor sleep, and binge cycles.

## What to prioritise on the plate

- **Protein** at most meals: eggs, fish, chicken, beans, lentils, lean beef, yogurt
- **Vegetables:** sukuma wiki, cabbage, salads, terere—volume with few calories
- **Starch portions** you can see: ugali, rice, chapati, matoke—measure what is normal for you, then reduce slightly if needed
- **Cooking fat:** measure oil at home; restaurant meals often contain more than you expect

## Tracking without obsession

Weigh yourself once or twice per week, same time of day. Watch the **7-day average** of calories and weight, not one heavy wedding meal or one “perfect” day. If energy crashes, periods become irregular, or you feel faint, increase calories and seek professional advice.

## When to see a professional

Speak to a doctor or dietitian if you are pregnant, breastfeeding, under 18, have diabetes, kidney disease, an eating disorder history, or take medications that affect appetite or weight. They can set safe targets and monitor labs.
$body$,
  published_at = coalesce(published_at, now())
where slug = 'daily-calorie-budget';

-- ---------------------------------------------------------------------------
-- 2. Kenyan meal portions
-- ---------------------------------------------------------------------------
update public.blog_posts set
  title = 'Portion sizes for common Kenyan meals',
  excerpt = 'Realistic calorie ranges for ugali, chapati, githeri, nyama choma, and everyday plates.',
  cover_image_url = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1',
  content = $body$
*Estimates vary by recipe, oil, and plate size. Use these as guides, then calibrate with your own food photos.*

## Ugali

- **Small scoop (about ½ cup cooked):** ~150–200 kcal
- **Typical home portion (1 cup):** ~250–350 kcal
- **Large restaurant mound:** can exceed 500 kcal

Tip: Serve ugali with plenty of sukuma or cabbage. Eat protein first, then add starch to comfortable fullness—not an empty plate rule.

## Chapati

- **One medium chapati (40–50 g):** ~120–150 kcal
- **Two at breakfast with sweet tea:** often 300+ kcal before any protein

Tip: Pair one chapati with eggs or beans instead of a second chapati when calories are tight.

## Githeri, maharagwe, and rice mixes

- **One cup cooked githeri:** ~250–350 kcal (higher if extra maize or oil)
- **One cup white rice (cooked):** ~200–240 kcal
- **Pilau (heaped serving spoon):** ~350–500 kcal depending on oil and meat

## Nyama choma and grilled meats

- **Chicken quarter (grilled, skin trimmed):** ~250–400 kcal
- **Small beef portion (palm-sized lean):** ~250–350 kcal
- **Shared platter + beer:** easily 800–1,200 kcal for one sitting

## Sukuma, salads, and fruit

- **Sukuma wiki (light oil):** ~50–80 kcal per cup
- **Kachumbari:** low calorie; watch extra oil on avocado portions
- **One medium banana or orange:** ~60–90 kcal

## Build the habit

Photograph your usual plate once per dish in My Daktari. Within two weeks you will know your real portions better than any generic chart.
$body$,
  published_at = coalesce(published_at, now())
where slug = 'kenyan-meal-portions';

-- ---------------------------------------------------------------------------
-- 3. Smart snacking
-- ---------------------------------------------------------------------------
update public.blog_posts set
  title = 'Smart snacking when calories are tight',
  excerpt = 'Protein- and fibre-rich snacks between 150–300 kcal that prevent evening overeating.',
  cover_image_url = 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
  content = $body$
Snacking is not cheating—it can stabilise blood sugar and stop you from arriving at dinner ravenous. The goal is **planned** snacks with protein or fibre, not grazing on mandazi and crisps.

## 150–200 kcal options

- One boiled egg + small fruit
- 200 ml plain yogurt (unsweetened) + cinnamon
- 20 g groundnuts (small handful) + tea without sugar
- One slice bread + thin layer peanut butter

## 200–300 kcal options

- Tuna (small tin in water) on two crispbreads
- Leftover sukuma wiki + half cup beans
- Smoothie: milk, banana, no added sugar (skip if you already had starch at lunch)

## Snacks to limit when dieting

- Mandazi, sausages in pastry, deep-fried chips
- Sweet chai with multiple spoons of sugar
- 500 ml soda or juice (often 150–250 kcal with little fullness)

## Timing

If lunch is light at 12:00, a 3:30 p.m. snack often prevents a 9:00 p.m. binge. Log the snack the same day in My Daktari so dinner portions stay honest.

## Hydration reminder

Thirst feels like hunger. Drink water first, wait 10 minutes, then decide if you still need food.
$body$,
  published_at = coalesce(published_at, now())
where slug = 'smart-snacking';

-- ---------------------------------------------------------------------------
-- Fix + enrich posts that may have corrupted columns from migration 003
-- ---------------------------------------------------------------------------
insert into public.blog_posts (title, slug, excerpt, content, cover_image_url, published_at) values
(
  'Protein on a Kenyan budget',
  'protein-on-a-budget',
  'Affordable protein from eggs, beans, omena, and lean meat—without expensive supplements.',
  $body$
Protein helps you recover from work and exercise, preserve muscle when losing weight, and feel full longer. Most active adults benefit from roughly **1.2–1.6 g protein per kg body weight** per day unless a clinician advises otherwise (kidney disease, certain metabolic conditions).

## Best-value sources in Kenya

**Eggs:** Two large eggs ≈ 12–14 g protein, ~140–180 kcal boiled. Buy weekly; boil a batch for grab-and-go snacks.

**Beans and lentils:** Maharagwe, ndengu, cowpeas—one cup cooked often provides 12–15 g protein plus fibre. Soak and cook in bulk; freeze portions.

**Omena and small fish:** Excellent protein, calcium, and omega-3s. Pan-fry with minimal oil or grill; blot excess oil.

**Chicken and lean beef:** Quarter portions, stew with tomato and onion instead of deep frying. Trim visible fat.

**Dairy:** Plain mala or yogurt—check labels for added sugar. Milk adds protein to porridge but also calories.

## Sample day (~70 kg active adult, ~100 g protein target)

- Breakfast: 2 eggs + sukuma (~20 g protein)
- Lunch: 1 cup beans + vegetables (~15 g)
- Snack: yogurt or groundnuts (~8–10 g)
- Dinner: palm-sized fish or chicken + starch portion (~30–40 g)

## Supplements?

Food first. Powders are optional if you cannot meet targets. Choose products with third-party testing if possible; they are not regulated like medicines.

Track seven days in My Daktari—most people are low at lunch and heavy at dinner. Shifting protein earlier reduces evening cravings.
$body$,
  'https://images.unsplash.com/photo-1484727817374-40f77f9c0e42',
  now() - interval '3 days'
),
(
  'Eating out in Nairobi without guessing',
  'eating-out-nairobi',
  'How to enjoy restaurants while estimating calories and portions honestly.',
  $body$
Eating out is social and cultural—you do not need to avoid it. Success comes from **consistent estimates**, not pretending a large platter was a salad.

## Before you order

Decide if this meal is your main energy for the day. If yes, keep breakfast and snacks lighter. If it is a business lunch, plan a smaller dinner.

## Typical plate ranges (one sitting)

- Grilled chicken quarter + salad: 450–650 kcal
- Fish fillet grilled + greens: 400–550 kcal
- Pilau (heaped spoon, with meat): 400–550 kcal
- Burger + chips: 700–1,000 kcal
- Pizza (2 medium slices): 500–800 kcal
- Indian thali (rice + curry + naan): 800–1,200 kcal

## Hidden add-ons

- Extra chapati: +120–150 kcal each
- Creamy sauces: +100–250 kcal
- Chips side: +300 kcal
- One 500 ml soda: ~200 kcal
- One beer: ~150–200 kcal

## Practical rules

1. Log a **conservative** estimate right after the meal.
2. Add vegetables or salad when offered—they improve fullness per calorie.
3. Share platters (nyama choma, pizza) and stop at comfortable fullness.
4. Compare photos in My Daktari when you revisit the same restaurant.

If weight stalls for three weeks, reduce frequency of large outings or shrink starch portions on eat-out days—not entire food groups.
$body$,
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0',
  now() - interval '6 days'
),
(
  'Building a balanced plate',
  'building-balanced-plate',
  'A simple plate method for home, office lunch, and family dinners.',
  $body$
You do not need a kitchen scale at every meal. The **balanced plate** method works across ugali nights, rice lunches, and mixed buffets.

## The template

- **½ plate:** Non-starchy vegetables—sukuma, cabbage, terere, salad, kachumbari
- **¼ plate:** Protein—fish, chicken, eggs, beans, lean beef
- **¼ plate:** Starch—ugali, rice, chapati, matoke, potatoes

## Cooking fat

At home, many dishes need only **1–2 teaspoons oil per person** for flavour. Restaurant and street food often use more—add ~100–200 kcal mentally when logging.

## Chapati nights

Chapati is starch. Count two chapati as your starch quarter and add a protein (eggs, beans, meat) plus vegetables. Avoid a third chapati unless you have calories to spare.

## Office lunch boxes

Pack vegetables first, then protein, then a measured starch container. Reheat sauces separately to control oil.

## Fruit and dessert

One piece of fruit after a meal often satisfies sweetness better than a second starch serving. Save mandazi and cake for intentional treats you log.

Practice one balanced meal daily for 14 days. Your My Daktari logs will show whether starch, drinks, or snacks are the bigger lever for you.
$body$,
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
  now() - interval '9 days'
),
(
  'Hydration, tea, and hidden calories',
  'hydration-and-tea',
  'Why drinks matter as much as food—and how to cut sugar without giving up chai culture.',
  $body$
Kenya runs on tea—and that is fine. The issue is **frequency × sugar × portion**, not tea itself.

## Water baseline

Most adults need roughly **2–2.5 litres fluid daily**, more in heat or after exercise. Plain water has zero calories and supports focus and digestion.

## Tea and coffee

- Unsweetened black tea or coffee: ~0–5 kcal
- Each level teaspoon sugar: ~15–20 kcal
- Two teas × two spoons before lunch: up to **80 kcal** “invisible” intake

Try reducing by half a spoon per cup for two weeks, or switch one daily tea to unsweetened.

## Juice, soda, and energy drinks

- 300 ml sweet juice: often 120–150 kcal
- 500 ml soda: often 200–250 kcal
- Large bottled “vitamin” drinks: check labels—many are sugary

## Alcohol

Beer, wine, and spirits add calories and often increase appetite. One 500 ml beer ≈ 200 kcal. Log alcohol honestly—it explains many plateaus.

## Action plan

For seven days, log every drink in meal notes. If beverages exceed 200 kcal/day, fix drinks before cutting dinner protein.
$body$,
  'https://images.unsplash.com/photo-1556670213-1adba2a72fbc',
  now() - interval '12 days'
),
(
  'Sustainable weight loss without extreme diets',
  'sustainable-weight-loss',
  'Slow, steady fat loss that protects muscle, mood, and long-term health.',
  $body$
*Not for pregnancy, eating disorder recovery, or children—seek specialist care.*

Crash diets (very low calories, juice-only weeks, unproven detox products) often cause rapid water loss, then rebound. **Sustainable** change is usually 0.25–0.75 kg per week for most adults.

## What works long term

- Moderate calorie deficit you can keep for months
- Protein at each meal
- Vegetables for volume and micronutrients
- Strength or resistance training 2× weekly when possible
- Sleep 7–8 hours—poor sleep raises hunger hormones

## Red flags to avoid

- Promises of 5+ kg fat loss per week
- Cutting out entire food groups without medical reason
- Unlabelled “slimming” pills from social media
- Punishing exercise you hate—you will quit

## Plateaus

After 4–6 weeks, weight may stall while habits improve. Adjust calories slightly, tighten logging accuracy, or add daily walking (30 minutes brisk). If still stuck after 8 weeks, see a clinician to rule out thyroid, medications, or stress.

## Mental health

Food is cultural and emotional. Shame slows progress. Aim for **better averages**, not perfection. My Daktari helps you see trends without judging single meals.
$body$,
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50e',
  now() - interval '15 days'
),
(
  'Iron-rich foods for energy',
  'iron-and-energy-kenya',
  'Dietary iron from local foods to support energy—especially for women and teens.',
  $body$
Low iron is common and can cause tiredness, poor concentration, and heavy periods feeling worse. Diet helps, but **confirm deficiency with a doctor** before high-dose supplements.

## Good iron sources

- Red meat (beef, goat) in modest portions
- Liver (very rich—small servings, not daily)
- Omena and sardines
- Beans, ndengu, dark leafy greens (iron from plants absorbs better with vitamin C)
- Fortified cereals if available

## Boost absorption

- Pair beans or sukuma with **orange, mango, or tomato**
- Avoid tea **with** iron-rich meals—tannins reduce absorption; drink tea between meals
- Cook in cast iron occasionally (small effect, but free)

## Who needs extra attention

- Teen girls and women with heavy periods
- Pregnant women (follow antenatal clinic iron plan)
- Frequent blood donors
- Vegetarians—plan protein and iron sources deliberately

## Supplements

Take only what your clinician prescribes. Excess iron harms the liver. Food-first strategies are safer for mild cases.

If fatigue persists despite diet, test for malaria, thyroid issues, sleep apnoea, and depression—calories alone do not explain everything.
$body$,
  'https://images.unsplash.com/photo-1540420773420-3366772f4999',
  now() - interval '18 days'
),
(
  'Blood sugar in everyday meals',
  'blood-sugar-everyday',
  'Balancing chapati, rice, and fruit for steadier energy—especially if diabetes runs in the family.',
  $body$
*If you have diabetes or are on glucose-lowering medication, follow your clinician’s plan—not this article alone.*

Blood sugar (glucose) rises after meals, especially large starch portions eaten quickly on an empty stomach.

## Steadier meals

- Never skip breakfast if you are prone to 11 a.m. crashes
- Combine starch with protein and fibre: beans, eggs, fish, vegetables
- Prefer whole maize/beans (githeri) over refined snacks alone
- Walk 10–15 minutes after large lunches when possible

## Watch these patterns

- Sweet chai + mandazi at 10 a.m. → spike then slump
- Large ugali portion without vegetables → fast glucose rise
- Late heavy dinner + little sleep → higher morning readings in some people

## Family history

If parents have type 2 diabetes, prevention matters: maintain healthy weight, stay active, and screen fasting glucose yearly after age 30–35 (earlier if advised).

## When to test

See a facility if you have thirst, frequent urination, blurred vision, slow-healing cuts, or unexplained weight loss. Early treatment prevents complications.

Log meals in My Daktari to spot which lunches leave you sleepy two hours later—that is often a portion or balance signal.
$body$,
  'https://images.unsplash.com/photo-1498837167922-ddd27525fac3',
  now() - interval '21 days'
),
(
  'Breakfast that keeps you full until lunch',
  'healthy-breakfast-kenya',
  'Quick Kenyan breakfast ideas with protein so you are not starving by 10 a.m.',
  $body$
A strong breakfast reduces mid-morning pastry runs and oversized lunch portions.

## Under 10 minutes

- 2 boiled eggs (prep night before) + banana
- Plain yogurt + handful of fruit
- Leftover githeri (½ cup) + tea with reduced sugar
- Oats cooked with milk, pinch of salt, no added sugar

## When you have more time

- Scrambled eggs with sukuma and one slice toast
- Uji with milk and groundnuts (measure portions—uji calories add up)
- Chapati **one** + beans instead of chapati only

## What to skip on busy mornings

- Tea + mandazi alone (mostly starch and fat, little protein)
- Large sugary juice
- Skipping food then “making up” at lunch with double portions

## Calories guide

Aim roughly **350–550 kcal** at breakfast if your daily target is ~2,000 kcal and you eat three meals plus a snack. Adjust up if you train in the morning.

Log breakfast for five days. If you are hungry by 10:00, add 10–15 g protein—not another chapati.
$body$,
  'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666',
  now() - interval '24 days'
),
(
  'Fibre, gut health, and fullness',
  'fibre-gut-health',
  'Why beans, greens, and whole grains help digestion, cholesterol, and appetite control.',
  $body$
Fibre is the part of plants your body does not fully digest. It feeds healthy gut bacteria, softens stools, and slows digestion so you feel full longer.

## Daily target

Many adults benefit from **25–30 g fibre per day**. Most Kenyans eating mainly refined starches and little vegetables fall short.

## Local high-fibre foods

- Beans, ndengu, cowpeas
- Sweet potato with skin
- Whole maize in githeri
- Sukuma, cabbage, terere
- Fruit with skin (apple, pear, passion fruit)
- Groundnuts and simsim in moderation

## Increase gradually

Adding fibre too fast causes gas. Increase by one serving every few days and drink enough water.

## Gut symptoms

Persistent pain, blood in stool, or sudden constipation warrant medical review—not just more vegetables.

Pair fibre with adequate protein and movement. My Daktari logs help you notice if bean-heavy lunches keep you satisfied until dinner—often they do.
$body$,
  'https://images.unsplash.com/photo-1511690745158-f978e9202592',
  now() - interval '27 days'
)
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content = excluded.content,
  cover_image_url = excluded.cover_image_url,
  published_at = excluded.published_at;
