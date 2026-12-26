export const examName = (exam, t) => (exam.mix ? t("finals.mixName", { subject: t(`courses.subjects.${exam.subject}`) }) : exam.title ?? t(`courses.subjects.${exam.subject}`));

export const fullName = (exam, t) => [examName(exam, t), exam.mix ? null : t(`finals.session.${exam.session}`), exam.year].filter(Boolean).join(" · ");
