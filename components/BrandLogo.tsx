type Props = {
  name: string;
  placement: "header" | "footer";
};

export default function BrandLogo({name, placement}: Props) {
  return (
    <a href="/" aria-label={name + " home"} className={`brand-link brand-link--${placement}`}>
      <span className="brand-logo">
        <img src="/brand/logo.webp" alt={name} width={1000} height={592} decoding="async"/>
      </span>
    </a>
  );
}
