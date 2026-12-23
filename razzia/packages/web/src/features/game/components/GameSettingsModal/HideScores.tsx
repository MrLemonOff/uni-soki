import { Controller, useFormContext } from "react-hook-form"
import { useTranslation } from "react-i18next"
import type { GameSettings } from "@razzia/common/types/game"
import Switch from "@razzia/web/components/Switch"
import SettingRow from "@razzia/web/features/game/components/GameSettingsModal/SettingRow"

const HideScores = () => {
  const { control } = useFormContext<GameSettings>()
  const { t } = useTranslation()

  return (
    <Controller
      control={control}
      name="hideScores"
      render={({ field }) => (
        <SettingRow
          label="game:settings.hideScores.label"
          hint="game:settings.hideScores.hint"
        >
          <Switch
            aria-label={t("game:settings.hideScores.label")}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        </SettingRow>
      )}
    />
  )
}

export default HideScores
