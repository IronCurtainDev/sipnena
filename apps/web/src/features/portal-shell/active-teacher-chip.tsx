import { useState } from "react";
import {
  listActiveTeachers,
  setActiveTeacherId,
  useCoursesStore,
} from "@/data/courses";
import { TeacherPickerDialog } from "./teacher-picker-dialog";

const LABELS = {
  none: "No teacher selected",
  switch: "Switch teacher",
  askAdmin: "Ask admin to create a teacher",
} as const;

export function ActiveTeacherChip() {
  const { store } = useCoursesStore();
  const [open, setOpen] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const copy = LABELS;
  const active = store.teachers.find(
    (t) => t.id === store.activeTeacherId && t.status === "active",
  );
  const activeTeachers = store.teachers.filter((t) => t.status === "active");

  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-950">
          {active?.name ?? copy.none}
        </span>
        {activeTeachers.length > 1 ? (
          <button
            type="button"
            onClick={() => {
              setPickedId(active?.id ?? activeTeachers[0]?.id ?? null);
              setOpen(true);
            }}
            className="text-xs font-bold text-teal-900 underline"
          >
            {copy.switch}
          </button>
        ) : activeTeachers.length === 0 ? (
          <span className="text-xs font-medium text-amber-900">
            {copy.askAdmin}
          </span>
        ) : null}
      </div>
      {open ? (
        <TeacherPickerDialog
          teachers={listActiveTeachers()}
          selectedId={pickedId}
          onSelect={setPickedId}
          onConfirm={() => {
            if (!pickedId) return;
            setActiveTeacherId(pickedId);
            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
