const COLORS = ["bg-answer-1", "bg-answer-2", "bg-answer-3", "bg-answer-4"]

interface Props {
  index: number
  count: number
  cover?: string
}

const QuizzTile = ({ index, count, cover }: Props) => (
  <span
    aria-hidden="true"
    className={`${COLORS[index % COLORS.length]} relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl text-2xl font-extrabold text-white`}
  >
    {cover ? (
      <>
        <img
          src={cover}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />
        <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-sm leading-tight">
          {count}
        </span>
      </>
    ) : (
      count
    )}
  </span>
)

export default QuizzTile
