// AELP admin style: square corners on everything in this section, including the shadcn inputs,
// selects, and buttons that are rounded by default.
export default function QuestionnaireLayout({ children }: { children: React.ReactNode }) {
  return <div className="[&_*]:rounded-none">{children}</div>;
}
