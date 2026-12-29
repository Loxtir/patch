import script from "../install/install.ps1?raw"
import { installer } from "../site"

export const GET = () => installer(script)
