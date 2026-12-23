export const COURSES_AREA = {
  base: "/courses",
  api: "/api/courses",
  key: "course",
  ai: "courses",
  title: "courses.title",
  unitN: "courses.chapterN",
  unitsCount: "courses.chaptersCount",
  name: (course, t) => t(`courses.subjects.${course.subject}`),
  kicker: (course, t) => [t("semesters.s1"), t(`courses.langs.${course.lang}`)],
};
