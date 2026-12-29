import script from "../install/install.sh?raw"
import { installer } from "../site"

export const GET = () => installer(script)
