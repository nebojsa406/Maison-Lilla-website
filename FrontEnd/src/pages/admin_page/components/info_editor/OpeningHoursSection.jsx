import { useState } from "react";
import styles from "./InfoEditor.module.css";

const dateFields = [
  { field: "date", label: "Date", type: "date" },
  { field: "start", label: "Opens", type: "time" },
  { field: "end", label: "Closes", type: "time" },
];
const weekDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const presetFields = [
  { field: "weekdayOpen", label: "Weekday opens" },
  {
    field: "weekdayClose",
    label: "Weekday closes",
    minField: "weekdayOpen",
  },
  { field: "weekendOpen", label: "Weekend opens" },
  {
    field: "weekendClose",
    label: "Weekend closes",
    minField: "weekendOpen",
  },
];
const timePattern = /^(?:[01]\d|2[0-3]):00$/;

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getWeekStart(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return getLocalDateString(date);
}

function getCurrentWeekStart() {
  return getWeekStart(getLocalDateString(new Date()));
}

function getWeekDates(weekStart) {
  const [year, month, day] = weekStart.split("-").map(Number);
  return weekDays.map((_weekDay, index) =>
    getLocalDateString(new Date(year, month - 1, day + index)),
  );
}

function createWeekDraft(weekStart, workTime) {
  const entriesByDate = new Map(
    workTime.map((entry) => [entry.date, entry]),
  );
  return getWeekDates(weekStart).map((date) => {
    const existing = entriesByDate.get(date);
    return {
      date,
      start: existing?.start || "",
      end: existing?.end || "",
    };
  });
}

function getEntryError(entry) {
  if (!timePattern.test(entry.start)) {
    return "Enter an opening time on the hour.";
  }
  if (!timePattern.test(entry.end)) {
    return "Enter a closing time on the hour.";
  }

  const [startHour, startMinute] = entry.start.split(":").map(Number);
  const [endHour, endMinute] = entry.end.split(":").map(Number);
  if (endHour * 60 + endMinute <= startHour * 60 + startMinute) {
    return "Closing time must be after opening time.";
  }
  return "";
}

function formatWeekDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeScheduledDate(dateString) {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateString || "");
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return `${yearText}-${String(month).padStart(2, "0")}-${String(day).padStart(
    2,
    "0",
  )}`;
}

function getScheduledWeekStart(dateString) {
  const normalizedDate = normalizeScheduledDate(dateString);
  if (!normalizedDate) return null;
  const [year, month, day] = normalizedDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return getLocalDateString(date);
}

function groupScheduledDates(workTime) {
  const groups = new Map();
  workTime.forEach((entry, index) => {
    const weekStart = getScheduledWeekStart(entry.date);
    const key = weekStart || "undated";
    if (!groups.has(key)) {
      groups.set(key, { key, weekStart, entries: [] });
    }
    groups.get(key).entries.push({ entry, index });
  });

  return [...groups.values()]
    .map((group) => ({
      ...group,
      entries: group.entries.sort((first, second) =>
        (normalizeScheduledDate(first.entry.date) || "").localeCompare(
          normalizeScheduledDate(second.entry.date) || "",
        ),
      ),
    }))
    .sort((first, second) => {
      if (!first.weekStart) return 1;
      if (!second.weekStart) return -1;
      return second.weekStart.localeCompare(first.weekStart);
    });
}

function formatScheduledWeek(weekStart) {
  const [year, month, day] = weekStart.split("-").map(Number);
  const weekEnd = new Date(year, month - 1, day + 6);
  return `${formatWeekDate(weekStart)} – ${formatWeekDate(getLocalDateString(weekEnd))}`;
}

function createEmptyWorkTimeEntry() {
  return {
    date: "",
    start: "",
    end: "",
  };
}

export default function OpeningHoursSection({
  info,
  setInfoField,
  onDraftChange,
}) {
  const workTime = Array.isArray(info.workTime) ? info.workTime : [];
  const preset = info.preset || {};
  const presets =
    Array.isArray(info.presets) && info.presets.length > 0
      ? info.presets
      : [preset];
  const [weekStart, setWeekStart] = useState(getCurrentWeekStart);
  const [weekDraft, setWeekDraft] = useState(() =>
    createWeekDraft(getCurrentWeekStart(), workTime),
  );
  const [hasScheduleDraft, setHasScheduleDraft] = useState(false);
  const [weekSubmitted, setWeekSubmitted] = useState(false);
  const [weekStatus, setWeekStatus] = useState("");
  const [isAddingPreset, setIsAddingPreset] = useState(false);
  const [newPreset, setNewPreset] = useState(() => ({ ...preset, name: "" }));
  const [presetError, setPresetError] = useState("");
  const [presetStatus, setPresetStatus] = useState("");
  const [scheduledWeekFilter, setScheduledWeekFilter] = useState("all");
  const scheduledWeeks = groupScheduledDates(workTime);
  const selectedScheduledWeek =
    scheduledWeekFilter === "all" ||
    scheduledWeeks.some((group) => group.key === scheduledWeekFilter)
      ? scheduledWeekFilter
      : "all";

  function updateEntry(index, field, value) {
    setWeekDraft((currentDraft) =>
      currentDraft.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, [field]: value } : entry,
      ),
    );
    setHasScheduleDraft(true);
    onDraftChange?.("schedule", true);
    setWeekSubmitted(false);
    setWeekStatus("");
  }

  function changeWeek(value) {
    if (!value) return;
    if (
      hasScheduleDraft &&
      !window.confirm("Discard unsaved opening hours for this week?")
    ) {
      return;
    }
    const nextWeekStart = getWeekStart(value);
    setWeekStart(nextWeekStart);
    setWeekDraft(createWeekDraft(nextWeekStart, workTime));
    setHasScheduleDraft(false);
    onDraftChange?.("schedule", false);
    setWeekSubmitted(false);
    setWeekStatus("");
  }

  function applyPreset() {
    setWeekDraft((currentDraft) =>
      currentDraft.map((entry, index) => {
        const isWeekday = index < 5;
        return {
          ...entry,
          start: isWeekday ? preset.weekdayOpen || "" : preset.weekendOpen || "",
          end: isWeekday ? preset.weekdayClose || "" : preset.weekendClose || "",
        };
      }),
    );
    setHasScheduleDraft(true);
    onDraftChange?.("schedule", true);
    setWeekSubmitted(false);
    setWeekStatus("");
  }

  function addWeek() {
    setWeekSubmitted(true);
    if (weekDraft.some((entry) => getEntryError(entry))) return;

    const weekDates = new Set(weekDraft.map((entry) => entry.date));
    const updatedWorkTime = [
      ...workTime.filter((entry) => !weekDates.has(entry.date)),
      ...weekDraft,
    ].sort((entryA, entryB) => entryA.date.localeCompare(entryB.date));
    setInfoField("root", "workTime", updatedWorkTime);
    setHasScheduleDraft(false);
    onDraftChange?.("schedule", false);
    setWeekStatus("All seven dates are in the schedule. Save information to persist these changes.");
  }

  function updatePresetField(field, value) {
    const updatedPreset = { ...preset, [field]: value };
    const selectedIndex = presets.findIndex(
      (savedPreset) => savedPreset.name === preset.name,
    );
    if (
      field === "name" &&
      value.trim() &&
      presets.some(
        (savedPreset, index) =>
          index !== selectedIndex &&
          savedPreset.name.trim().toLowerCase() === value.trim().toLowerCase(),
      )
    ) {
      setPresetError("A preset with that name already exists.");
      return;
    }

    const updatedPresets = presets.map((savedPreset, index) =>
      index === selectedIndex ? updatedPreset : savedPreset,
    );
    setInfoField("root", "presets", updatedPresets);
    setInfoField("root", "preset", updatedPreset);
    setPresetError("");
    setPresetStatus("");
  }

  function startAddingPreset() {
    setNewPreset({ ...preset, name: "" });
    setPresetError("");
    setPresetStatus("");
    onDraftChange?.("preset", false);
    setIsAddingPreset(true);
  }

  function addPreset() {
    const name = newPreset.name.trim();
    if (!name) {
      setPresetError("Enter a name for the preset.");
      return;
    }

    if (
      presets.some(
        (savedPreset) =>
          savedPreset.name.trim().toLowerCase() === name.toLowerCase(),
      )
    ) {
      setPresetError("A preset with that name already exists.");
      return;
    }

    const weekdayError = getEntryError({
      start: newPreset.weekdayOpen,
      end: newPreset.weekdayClose,
    });
    const weekendError = getEntryError({
      start: newPreset.weekendOpen,
      end: newPreset.weekendClose,
    });
    if (weekdayError || weekendError) {
      setPresetError(weekdayError || weekendError);
      return;
    }

    const addedPreset = { ...newPreset, name };
    setInfoField("root", "presets", [...presets, addedPreset]);
    setInfoField("root", "preset", addedPreset);
    onDraftChange?.("preset", false);
    setIsAddingPreset(false);
    setPresetError("");
    setPresetStatus("Preset added. Save information to persist it.");
  }

  function addEntry() {
    setInfoField("root", "workTime", [
      ...workTime,
      createEmptyWorkTimeEntry(),
    ]);
  }

  function removeEntry(index) {
    setInfoField(
      "root",
      "workTime",
      workTime.filter((_entry, entryIndex) => entryIndex !== index),
    );
  }

  return (
    <section className={styles.worktime_info}>
      <div className={styles.worktime_heading}>
        <h2>Opening hours</h2>
        <p>Set a saved weekly preset, then review and edit each day before adding the week.</p>
      </div>

      <div className={styles.preset_library}>
        <div className={styles.preset_library_heading}>
          <h3>Presets</h3>
          <button
            type="button"
            className={styles.add_schedule_button}
            onClick={startAddingPreset}
          >
            Add preset
          </button>
        </div>
        <div
          className={styles.preset_list}
          role="group"
          aria-label="Saved opening-hours presets"
        >
          {presets.map((savedPreset) => (
            <button
              type="button"
              className={
                savedPreset.name === preset.name
                  ? styles.preset_option_selected
                  : styles.preset_option
              }
              aria-pressed={savedPreset.name === preset.name}
              key={savedPreset.name}
              onClick={() => {
                setInfoField("root", "preset", savedPreset);
                setPresetError("");
                setPresetStatus("");
              }}
            >
              {savedPreset.name}
            </button>
          ))}
        </div>
        {presetError && (
          <p className={styles.schedule_error} role="alert">
            {presetError}
          </p>
        )}
        {presetStatus && (
          <p className={styles.week_status} role="status">
            {presetStatus}
          </p>
        )}
      </div>

      {isAddingPreset && (
        <div className={styles.preset_editor}>
          <h3>Add a weekly preset</h3>
          <label className={styles.schedule_field} htmlFor="new-opening-preset-name">
            Preset name
            <input
              className={styles.worktime_input}
              id="new-opening-preset-name"
              type="text"
              value={newPreset.name}
              onChange={(event) => {
              onDraftChange?.("preset", true);
              setNewPreset({ ...newPreset, name: event.target.value });
              }}
            />
          </label>
          <div className={styles.preset_fields}>
            {presetFields.map(({ field, label, minField }) => (
              <label
                className={styles.schedule_field}
                htmlFor={`new-opening-preset-${field}`}
                key={field}
              >
                {label}
                <input
                  className={styles.worktime_input}
                  id={`new-opening-preset-${field}`}
                  type="time"
                  step="3600"
                  min={minField ? newPreset[minField] : undefined}
                  value={newPreset[field] || ""}
                  onChange={(event) => {
                    onDraftChange?.("preset", true);
                    setNewPreset({
                      ...newPreset,
                      [field]: event.target.value,
                    });
                  }}
                />
              </label>
            ))}
          </div>
          <div className={styles.preset_actions}>
            <button
              type="button"
              className={styles.add_schedule_button}
              onClick={addPreset}
            >
              Save preset
            </button>
            <button
              type="button"
              className={styles.remove_schedule_button}
              onClick={() => {
                setIsAddingPreset(false);
                onDraftChange?.("preset", false);
                setPresetError("");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className={styles.preset_editor}>
        <h3>Selected preset</h3>
        <label className={styles.schedule_field} htmlFor="opening-preset-name">
          Preset name
          <input
            className={styles.worktime_input}
            id="opening-preset-name"
            type="text"
            required
            value={preset.name || ""}
            onChange={(event) => updatePresetField("name", event.target.value)}
          />
        </label>
        <div className={styles.preset_fields}>
          {presetFields.map(({ field, label, minField }) => (
            <label
              className={styles.schedule_field}
              htmlFor={`opening-preset-${field}`}
              key={field}
            >
              {label}
              <input
                className={styles.worktime_input}
                id={`opening-preset-${field}`}
                type="time"
                step="3600"
                min={minField ? preset[minField] : undefined}
                required
                value={preset[field] || ""}
                onChange={(event) =>
                  updatePresetField(field, event.target.value)
                }
              />
            </label>
          ))}
        </div>
      </div>

      <div className={styles.week_builder}>
        <div className={styles.week_builder_heading}>
          <h3>Build a week</h3>
          <label className={styles.schedule_field} htmlFor="opening-week-start">
            Choose a date in the week
            <input
              className={styles.worktime_input}
              id="opening-week-start"
              type="date"
              value={weekStart}
              onChange={(event) => changeWeek(event.target.value)}
            />
          </label>
        </div>
        <button
          type="button"
          className={styles.add_schedule_button}
          onClick={applyPreset}
        >
          Apply {preset.name || "preset"} to this week
        </button>
        {weekDraft.map((entry, index) => {
          const error = getEntryError(entry);
          const inputId = `week-${entry.date}`;
          return (
            <div className={styles.week_day_container} key={entry.date}>
              <div className={styles.week_day_heading}>
                <strong>{weekDays[index]}</strong>
                <span>{formatWeekDate(entry.date)}</span>
              </div>
              <label className={styles.schedule_field} htmlFor={`${inputId}-start`}>
                Opens
                <input
                  className={styles.worktime_input}
                  id={`${inputId}-start`}
                  type="time"
                  step="3600"
                  value={entry.start}
                  aria-invalid={weekSubmitted && Boolean(error)}
                  aria-describedby={weekSubmitted && error ? `${inputId}-error` : undefined}
                  onChange={(event) =>
                    updateEntry(index, "start", event.target.value)
                  }
                />
              </label>
              <label className={styles.schedule_field} htmlFor={`${inputId}-end`}>
                Closes
                <input
                  className={styles.worktime_input}
                  id={`${inputId}-end`}
                  type="time"
                  step="3600"
                  value={entry.end}
                  aria-invalid={weekSubmitted && Boolean(error)}
                  aria-describedby={weekSubmitted && error ? `${inputId}-error` : undefined}
                  onChange={(event) =>
                    updateEntry(index, "end", event.target.value)
                  }
                />
              </label>
              {weekSubmitted && error && (
                <p className={styles.schedule_error} id={`${inputId}-error`}>
                  {error}
                </p>
              )}
            </div>
          );
        })}
        <button
          type="button"
          className={styles.add_schedule_button}
          onClick={addWeek}
        >
          Add all 7 dates
        </button>
        {weekStatus && (
          <p className={styles.week_status} role="status">
            {weekStatus}
          </p>
        )}
      </div>

      <details className={styles.scheduled_dates}>
        <summary className={styles.scheduled_dates_summary}>
          <span>Scheduled dates ({workTime.length})</span>
          <span className={styles.scheduled_dates_hint}>
            Grouped by week, newest first. Select a week to find dates quickly.
          </span>
        </summary>
        {workTime.length === 0 && (
          <p className={styles.empty_worktime}>No opening dates added yet.</p>
        )}
        {scheduledWeeks.length > 0 && (
          <label
            className={`${styles.schedule_field} ${styles.scheduled_week_filter}`}
            htmlFor="scheduled-week-filter"
          >
            Find a week
            <select
              className={styles.worktime_input}
              id="scheduled-week-filter"
              value={selectedScheduledWeek}
              onChange={(event) => setScheduledWeekFilter(event.target.value)}
            >
              <option value="all">All weeks ({scheduledWeeks.length})</option>
              {scheduledWeeks.map((group) => (
                <option key={group.key} value={group.key}>
                  {group.weekStart
                    ? `${formatScheduledWeek(group.weekStart)} (${group.entries.length})`
                    : `Dates without a valid date (${group.entries.length})`}
                </option>
              ))}
            </select>
          </label>
        )}
        {scheduledWeeks
          .filter(
            (group) =>
              selectedScheduledWeek === "all" ||
              group.key === selectedScheduledWeek,
          )
          .map((group) => {
            const label = group.weekStart
              ? formatScheduledWeek(group.weekStart)
              : "Dates without a valid date";
            const entries = group.entries.map(({ entry, index }) => (
              <div
                className={styles.day_container}
                key={`${entry.date}-${index}`}
              >
                {dateFields.map(({ field, label: fieldLabel, type }) => {
                  const inputId = `worktime-${index}-${field}`;
                  return (
                    <label
                      className={styles.schedule_field}
                      htmlFor={inputId}
                      key={field}
                    >
                      {fieldLabel}
                      <input
                        className={styles.worktime_input}
                        id={inputId}
                        type={type}
                        step={type === "time" ? "3600" : undefined}
                        value={entry[field]}
                        required
                        onChange={(event) =>
                          setInfoField(
                            "root",
                            "workTime",
                            workTime.map((workTimeEntry, entryIndex) =>
                              entryIndex === index
                                ? {
                                    ...workTimeEntry,
                                    [field]: event.target.value,
                                  }
                                : workTimeEntry,
                            ),
                          )
                        }
                      />
                    </label>
                  );
                })}
                <button
                  type="button"
                  className={styles.remove_schedule_button}
                  onClick={() => removeEntry(index)}
                  aria-label={`Remove opening hours for ${entry.date}`}
                >
                  Remove date
                </button>
              </div>
            ));

            if (selectedScheduledWeek === group.key) {
              return (
                <section
                  className={styles.scheduled_week_selected}
                  key={group.key}
                  aria-label={label}
                >
                  <h3>{label}</h3>
                  {entries}
                </section>
              );
            }

            return (
              <details className={styles.scheduled_week} key={group.key}>
                <summary>
                  <span>{label}</span>
                  <span>{group.entries.length} dates</span>
                </summary>
                {entries}
              </details>
            );
          })}
        <button
          type="button"
          className={styles.add_schedule_button}
          onClick={addEntry}
        >
          Add date
        </button>
      </details>
    </section>
  );
}
