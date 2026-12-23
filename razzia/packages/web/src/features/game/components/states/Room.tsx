import { Lock, Maximize2, X } from "lucide-react"
import { AlertDialog } from "radix-ui"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import type { Player } from "@razzia/common/types/game"
import type { ManagerStatusDataMap } from "@razzia/common/types/game/status"
import { EVENTS } from "@razzia/common/constants"
import Avatar from "@razzia/web/components/Avatar"
import LiquidQr from "@razzia/web/components/LiquidQr"
import PlayerMenu from "@razzia/web/features/game/components/PlayerMenu"
import PlayerConnectionStatus from "@razzia/web/features/game/components/PlayerConnectionStatus"
import {
  useEvent,
  useSocket,
} from "@razzia/web/features/game/contexts/socket-context"
import { useManagerStore } from "@razzia/web/features/game/stores/manager"
import { useOnClickOutside } from "@razzia/web/hooks/useOnClickOutside"

interface Props {
  data: ManagerStatusDataMap["SHOW_ROOM"]
}

const Room = ({ data: { text, inviteCode } }: Props) => {
  const { gameId, players, locked } = useManagerStore()
  const { socket } = useSocket()
  const webUrl = `${window.location.origin}/arena`
  const [playerList, setPlayerList] =
    useState<Array<Player & { timedOut?: boolean }>>(players)
  const [qrOpen, setQrOpen] = useState(false)
  const qrContentRef = useRef<HTMLDivElement>(null)
  const { t } = useTranslation()

  useOnClickOutside({ ref: qrContentRef, handler: () => setQrOpen(false) })

  useEvent(EVENTS.MANAGER.NEW_PLAYER, (player) => {
    setPlayerList([...playerList, player])
  })

  useEvent(EVENTS.MANAGER.REMOVE_PLAYER, (playerId) => {
    setPlayerList(playerList.filter((p) => p.id !== playerId))
  })

  useEvent(EVENTS.MANAGER.PLAYER_KICKED, (playerId) => {
    setPlayerList(playerList.filter((p) => p.id !== playerId))
  })

  useEvent(
    EVENTS.MANAGER.PLAYER_UPDATED,
    ({ previousId, player, timedOut }) => {
      setPlayerList((list) =>
        list.map((p) => (p.id === previousId ? { ...player, timedOut } : p)),
      )
    },
  )

  const handleKick = (playerId: string) => () => {
    if (!gameId) {
      return
    }

    socket.emit(EVENTS.MANAGER.KICK_PLAYER, {
      gameId,
      playerId,
    })
  }

  const handleBan = (playerId: string) => () => {
    if (!gameId) {
      return
    }

    socket.emit(EVENTS.MANAGER.BAN_PLAYER, {
      gameId,
      playerId,
    })
  }

  const handleCloseQrCode = () => setQrOpen(false)

  return (
    <section className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-2">
      <div className="mb-10 flex flex-col-reverse items-center gap-3 md:flex-row md:items-stretch">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="flex flex-col items-center justify-center rounded-xl bg-card px-6 py-4 md:flex-row">
            <div>
              <p className="text-2xl font-bold">{t("game:joinInstruction")}</p>
              <p className="max-w-64 text-lg font-extrabold break-all">
                <bdi dir="ltr">{webUrl}</bdi>
              </p>
            </div>

            <div className="my-4 h-0.5 w-full bg-accent md:mx-4 md:h-full md:w-0.5" />

            <div>
              <p className="text-2xl font-bold">{t("game:gamePinLabel")}</p>
              <p className="text-6xl font-extrabold tabular-nums">
                <bdi dir="ltr">
                {locked
                  ? Array.from(inviteCode ?? "", (_, i) => (
                      <span
                        key={i}
                        className="inline-block w-[1ch] text-center"
                      >
                        #
                      </span>
                    ))
                  : inviteCode}
                </bdi>
              </p>
            </div>
          </div>
        </div>

        {locked ? (
          <div className="flex size-40 shrink-0 items-center justify-center rounded-xl bg-card p-2">
            <Lock className="size-16" />
          </div>
        ) : (
          <AlertDialog.Root open={qrOpen} onOpenChange={setQrOpen}>
            <AlertDialog.Trigger
              aria-label={t("game:showQrCode")}
              className="group relative flex h-40 shrink-0 cursor-pointer rounded-xl"
            >
              <LiquidQr
                className="h-full w-auto"
                label={t("game:showQrCode")}
                value={`${webUrl}?code=${inviteCode}`}
              />
              <div className="absolute inset-0 flex items-center justify-center rounded-xl opacity-0 transition-opacity group-hover:opacity-100">
                <div className="rounded-md bg-black/80 p-2">
                  <Maximize2 className="size-6 text-white" />
                </div>
              </div>
            </AlertDialog.Trigger>

            <AlertDialog.Portal>
              <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
              <AlertDialog.Content
                ref={qrContentRef}
                className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card p-6"
              >
                <button
                  onClick={handleCloseQrCode}
                  aria-label={t("common:close")}
                  className="absolute -top-3 -end-3 rounded-full bg-card p-1.5 shadow-md hover:bg-muted"
                >
                  <X className="size-6 text-foreground" />
                </button>
                <LiquidQr
                  className="size-56 md:size-70 lg:size-95"
                  label={t("game:showQrCode")}
                  value={`${webUrl}?code=${inviteCode}`}
                />
              </AlertDialog.Content>
            </AlertDialog.Portal>
          </AlertDialog.Root>
        )}
      </div>

      <h2 className="mb-6 text-4xl font-bold text-on-page">
        {t(text)}
      </h2>

      <div className="flex flex-wrap justify-center gap-3">
        {playerList.map((player) => (
          <div
            key={player.id}
            className="relative flex items-center gap-3 rounded-xl bg-primary py-2 ps-3 pe-2 font-bold text-on-primary has-[[data-lost]]:bg-primary/50 has-[[data-lost]]:text-on-primary/60"
          >
            <Avatar avatar={player.avatar} name={player.username} size={44} />
            <span className="text-2xl drop-shadow-sm">{player.username}</span>
            <div className="ms-2">
              <PlayerMenu
                name={player.username}
                onKick={handleKick(player.id)}
                onBan={handleBan(player.id)}
              />
            </div>
            {!player.connected && (
              <PlayerConnectionStatus
                key={String(player.timedOut)}
                timedOut={player.timedOut}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Room
