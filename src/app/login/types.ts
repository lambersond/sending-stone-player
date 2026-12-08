/** Sign in's Public device switch: whether this browser's cookie marks it public, as drawn. */
export type PublicDeviceSwitchProps = { on: boolean }

/** The switch's state: on as last turned, whether saving it failed, and turning it. */
export type PublicDeviceState = {
  on: boolean
  failed: boolean
  turn: (on: boolean) => void
}
