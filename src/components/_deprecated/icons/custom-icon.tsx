import CSSLogo from "@/components/_deprecated/icons/svg/Official_CSS_Logo.svg";
import Blender from "@/components/_deprecated/icons/svg/Blender_logo_no_text.svg";
import Tailwind from "@/components/_deprecated/icons/svg/Tailwind_CSS_Logo.svg";

export const CSSIcon = (_props: { size?: number }) => {
  return <img src={CSSLogo} alt="CSS" />;
};

export const BlenderIcon = (_props: { size?: number }) => {
  return <img src={Blender} alt="Blender" />;
};

export const TailwindIcon = (_props: { size?: number }) => {
  return <img src={Tailwind} alt="Tailwind" />;
};
