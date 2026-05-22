import { AppImage } from "./AppImage";
import { MEAL_TYPE_OPTIONS, type MealTypeId } from "../lib/images";

export function MealTypeImagePicker({
  value,
  onChange,
}: {
  value: MealTypeId | "";
  onChange: (id: MealTypeId) => void;
}) {
  return (
    <fieldset className="meal-type-field">
      <legend>Meal type</legend>
      <div className="meal-type-row" role="group" aria-label="Meal type">
        {MEAL_TYPE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`meal-type-btn meal-type-btn--img${value === opt.id ? " active" : ""}`}
            aria-pressed={value === opt.id}
            onClick={() => onChange(opt.id)}
          >
            <AppImage
              src={opt.image}
              alt=""
              variant="thumb"
              className="meal-type-bg-frame"
              imgClassName="meal-type-bg"
              decorative
            />
            <span className="meal-type-label">{opt.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
