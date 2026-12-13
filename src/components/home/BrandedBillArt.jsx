import logo from "../../config/logo";

// rows of the drawn invoice: [name width, amount width]
const ROWS = [
  [60, 18],
  [45, 16],
  [70, 18],
  [52, 15],
  [40, 17],
];

// invoice with the shop's own mark in the header, only for looks
export default function BrandedBillArt() {
  return (
    <div className="branded-art" aria-hidden="true">
      <span className="branded-art-back" />

      <div className="branded-art-paper">
        <div className="branded-art-band">
          <img src={logo} alt="" />
          <div className="branded-art-heading">
            <span style={{ width: "70%" }} />
            <span style={{ width: "45%" }} />
          </div>
        </div>

        <div className="branded-art-body">
          {ROWS.map(([name, amount], index) => (
            <div className="branded-art-row" key={index}>
              <span className="branded-art-qty" />
              <span className="branded-art-line" style={{ maxWidth: `${name}%` }} />
              <span className="branded-art-amount" style={{ width: `${amount}%` }} />
            </div>
          ))}

          <div className="branded-art-total">
            <span />
            <b />
          </div>
        </div>
      </div>
    </div>
  );
}
