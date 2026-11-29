import CSSLogo from "@/assets/Official_CSS_Logo.svg";
import Blender from "@/assets/Blender_logo_no_text.svg";
import Tailwind from "@/assets/Tailwind_CSS_Logo.svg";


export const CSSIcon = (_props: { size?: number }) => {
  return (
    <img src={CSSLogo} alt="CSS" />
  );
}

export const BlenderIcon = (_props: { size?: number }) => {
  return (
    <img src={Blender} alt="Blender" />
  );
}

export const TailwindIcon = (_props: { size?: number }) => {
  return (
    <img src={Tailwind} alt="Tailwind"/>
  );
}