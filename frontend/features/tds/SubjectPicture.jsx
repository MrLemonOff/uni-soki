export default function SubjectPicture({ subject, size = 28 }) {
  return <img src={`/subjects/${subject}.png?v=1`} alt="" width={size} height={size} style={{ display: "block", objectFit: "contain" }} />;
}
