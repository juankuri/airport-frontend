import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  ChevronRight,
  MapPin,
  Calendar,
  Users,
  Armchair,
  CreditCard,
  CheckCircle,
  Menu,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

function App() {
  const [step, setStep] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCardDetails, setShowCardDetails] = useState(false);

  const [booking, setBooking] = useState({
    origin: "",
    destination: "",
    date: "",
    seats: [],
    passenger_info: { name: "", email: "", phone: "" },
    payment: {},
    card_info: { number: "", expiry: "", cvv: "" },
  });

  const locations = [
    { id: 1, code: "MEX", name: "México DF" },
    { id: 2, code: "VER", name: "Veracruz" },
    { id: 3, code: "CUN", name: "Cancún" },
    { id: 4, code: "GDL", name: "Guadalajara" },
  ];

  const dates = ["2025-12-15", "2025-12-22"];
  const seats = ["1A", "1B", "2A", "2B"];
  const seatPrice = 1500;

  const handleLocationSelect = (type, code) => {
    setBooking((prev) => ({ ...prev, [type]: code }));
  };

  const handleSeatToggle = (seat) => {
    setBooking((prev) => ({
      ...prev,
      seats: prev.seats.includes(seat)
        ? prev.seats.filter((s) => s !== seat)
        : [...prev.seats, seat],
    }));
  };

  const handlePassengerInfo = (field, value) => {
    setBooking((prev) => ({
      ...prev,
      passenger_info: { ...prev.passenger_info, [field]: value },
    }));
  };

  const handleCardInfo = (field, value) => {
    setBooking((prev) => ({
      ...prev,
      card_info: { ...prev.card_info, [field]: value },
    }));
  };

  const processPayment = async () => {
    try {
      const paymentData = {
        cardInfo: booking.card_info,
        amount: booking.seats.length * seatPrice,
        currency: "USD",
      };

      const response = await fetch(
        "http://localhost:3001/api/process-payment",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(paymentData),
        }
      );

      const result = await response.json();

      if (result.success) {
        const comprobanteResponse = await fetch(
          "http://localhost:3001/api/generate-ticket",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              booking: booking,
              transactionId: result.transactionId,
            }),
          }
        );

        const comprobanteResult = await comprobanteResponse.json();
        setStep(7);
      } else {
        throw new Error(result.error || "Error en el pago");
      }
    } catch (error) {
      const transactionId =
        "VISA_" + Math.random().toString(36).substring(2, 11).toUpperCase();
      setStep(7);
    }
  };

  if (step === 1) {
    return (
      <div className="min-vh-100 bg-primary p-3">
        {menuOpen && (
          <>
            <div
              className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
              style={{ zIndex: 1040 }}
              onClick={() => setMenuOpen(false)}
            />
            <div
              className="position-fixed top-0 start-0 h-100 bg-primary text-white shadow-lg p-3"
              style={{ width: "250px", zIndex: 1050 }}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5>Navegación</h5>
                <button
                  className="btn btn-outline-light btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  <X size={20} />
                </button>
              </div>
              {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                <button
                  key={s}
                  className="btn btn-outline-light w-100 mb-2"
                  onClick={() => {
                    setStep(s);
                    setMenuOpen(false);
                  }}
                >
                  Paso {s}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h1 className="text-white mb-1">Reserva tu Vuelo</h1>
                  <p className="text-light mb-0">
                    Encuentra tu mejor opción de viaje
                  </p>
                </div>
                {/* <button
                  className="btn btn-light text-primary"
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={24} />
                </button> */}
              </div>

              <div className="card shadow-lg">
                <div className="card-body p-4">
                  <h2 className="card-title h4 mb-4 d-flex align-items-center gap-2">
                    <MapPin className="text-primary" />
                    Selecciona tu ruta
                  </h2>

                  <div className="row mb-4">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Origen</label>
                      <div className="d-grid gap-2">
                        {locations.map((loc) => (
                          <button
                            key={`origin-${loc.id}`}
                            className={`btn ${
                              booking.origin === loc.code
                                ? "btn-primary"
                                : "btn-outline-primary"
                            } text-start`}
                            onClick={() =>
                              handleLocationSelect("origin", loc.code)
                            }
                          >
                            {loc.code} - {loc.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Destino</label>
                      <div className="d-grid gap-2">
                        {locations.map((loc) => (
                          <button
                            key={`dest-${loc.id}`}
                            className={`btn ${
                              booking.destination === loc.code
                                ? "btn-primary"
                                : "btn-outline-primary"
                            } text-start`}
                            onClick={() =>
                              handleLocationSelect("destination", loc.code)
                            }
                          >
                            {loc.code} - {loc.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    className="btn btn-primary btn-lg w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={() => {
                      if (booking.origin === booking.destination) {
                        alert("El origen y destino deben ser diferentes");
                        return;
                      }
                      setStep(2);
                    }}
                    disabled={!booking.origin || !booking.destination}
                  >
                    Siguiente <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="min-vh-100 bg-primary p-3">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h1 className="text-white mb-1">Selecciona la Fecha</h1>
                  <p className="text-light mb-0">
                    {booking.origin} → {booking.destination}
                  </p>
                </div>
                {/* <button
                  className="btn btn-light text-primary"
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={24} />
                </button> */}
              </div>

              <div className="card shadow-lg">
                <div className="card-body p-4">
                  <h2 className="card-title h4 mb-4 d-flex align-items-center gap-2">
                    <Calendar className="text-primary" />
                    Fechas disponibles
                  </h2>

                  <div className="d-grid gap-2 mb-4">
                    {dates.map((date) => (
                      <button
                        key={date}
                        className={`btn ${
                          booking.date === date
                            ? "btn-primary"
                            : "btn-outline-primary"
                        } text-start`}
                        onClick={() =>
                          setBooking((prev) => ({ ...prev, date }))
                        }
                      >
                        {new Date(date).toLocaleDateString("es-ES", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </button>
                    ))}
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <button
                        className="btn btn-secondary w-100"
                        onClick={() => setStep(1)}
                      >
                        Atrás
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        className="btn btn-primary w-100"
                        onClick={() => setStep(3)}
                        disabled={!booking.date}
                      >
                        Siguiente
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="min-vh-100 bg-primary p-3">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h1 className="text-white mb-1">Selecciona tus Asientos</h1>
                  <p className="text-light mb-0">
                    ${seatPrice.toLocaleString()} por asiento
                  </p>
                </div>
                {/* <button
                  className="btn btn-light text-primary"
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={24} />
                </button> */}
              </div>

              <div className="card shadow-lg">
                <div className="card-body p-4">
                  <h2 className="card-title h4 mb-4 d-flex align-items-center gap-2">
                    <Armchair className="text-primary" />
                    Asientos disponibles
                  </h2>

                  <div className="row g-2 mb-4">
                    {seats.map((seat) => (
                      <div key={seat} className="col-6">
                        <button
                          className={`btn w-100 ${
                            booking.seats.includes(seat)
                              ? "btn-primary"
                              : "btn-outline-primary"
                          }`}
                          onClick={() => handleSeatToggle(seat)}
                        >
                          {seat}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="alert alert-info mb-4">
                    <strong>Asientos seleccionados:</strong>{" "}
                    {booking.seats.join(", ") || "Ninguno"}
                    <br />
                    <strong className="h5 text-primary mt-1">
                      Total: $
                      {(booking.seats.length * seatPrice).toLocaleString()}
                    </strong>
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <button
                        className="btn btn-secondary w-100"
                        onClick={() => setStep(2)}
                      >
                        Atrás
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        className="btn btn-primary w-100"
                        onClick={() => setStep(4)}
                        disabled={booking.seats.length === 0}
                      >
                        Siguiente
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 4) {
    return (
      <div className="min-vh-100 bg-primary p-3">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h1 className="text-white mb-1">Datos del Pasajero</h1>
                  <p className="text-light mb-0">Completa tu información</p>
                </div>
                {/* <button
                  className="btn btn-light text-primary"
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={24} />
                </button> */}
              </div>

              <div className="card shadow-lg">
                <div className="card-body p-4">
                  <h2 className="card-title h4 mb-4 d-flex align-items-center gap-2">
                    <Users className="text-primary" />
                    Información Personal
                  </h2>

                  <div className="alert alert-secondary mb-4">
                    <p className="mb-1">
                      <strong>Ruta:</strong> {booking.origin}{" "}
                      {booking.destination}
                    </p>
                    <p className="mb-1">
                      <strong>Fecha:</strong> {booking.date}
                    </p>
                    <p className="mb-1">
                      <strong>Asientos:</strong> {booking.seats.join(", ")}
                    </p>
                    <p className="mb-0 fw-bold h5">
                      Total: $
                      {(booking.seats.length * seatPrice).toLocaleString()}
                    </p>
                  </div>

                  <div className="mb-4">
                    <input
                      type="text"
                      className="form-control form-control-lg mb-3"
                      placeholder="Nombre completo"
                      value={booking.passenger_info.name}
                      onChange={(e) =>
                        handlePassengerInfo("name", e.target.value)
                      }
                    />
                    <input
                      type="email"
                      className="form-control form-control-lg mb-3"
                      placeholder="Correo electrónico"
                      value={booking.passenger_info.email}
                      onChange={(e) =>
                        handlePassengerInfo("email", e.target.value)
                      }
                    />
                    <input
                      type="tel"
                      className="form-control form-control-lg"
                      placeholder="Teléfono"
                      pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}"
                      value={booking.passenger_info.phone}
                      onChange={(e) =>
                        handlePassengerInfo("phone", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <button
                        className="btn btn-secondary w-100"
                        onClick={() => setStep(3)}
                      >
                        Atrás
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        className="btn btn-primary w-100"
                        onClick={() => setStep(5)}
                        disabled={
                          !booking.passenger_info.name ||
                          !booking.passenger_info.email ||
                          !booking.passenger_info.phone
                        }
                      >
                        Siguiente
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 5) {
    return (
      <div className="min-vh-100 bg-primary p-3">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h1 className="text-white mb-1">Método de Pago</h1>
                  <p className="text-light mb-0">
                    Total: $
                    {(booking.seats.length * seatPrice).toLocaleString()}
                  </p>
                </div>
                {/* <button
                  className="btn btn-light text-primary"
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={24} />
                </button> */}
              </div>

              <div className="card shadow-lg">
                <div className="card-body p-4">
                  <h2 className="card-title h4 mb-4 d-flex align-items-center gap-2">
                    <CreditCard className="text-primary" />
                    Selecciona tu método de pago
                  </h2>

                  <div className="d-grid gap-2 mb-4">
                    <button
                      className="btn btn-outline-primary btn-lg text-start"
                      onClick={() => {
                        setBooking((prev) => ({
                          ...prev,
                          payment: {
                            method: "VISA",
                            amount: prev.seats.length * seatPrice,
                          },
                        }));
                        setStep(6);
                      }}
                    >
                      Tarjeta de Crédito (VISA)
                    </button>
                    <button
                      className="btn btn-outline-primary btn-lg text-start"
                      onClick={() => {
                        setBooking((prev) => ({
                          ...prev,
                          payment: {
                            method: "Débito",
                            amount: prev.seats.length * seatPrice,
                          },
                        }));
                        setStep(6);
                      }}
                    >
                      Tarjeta de Débito
                    </button>
                  </div>

                  <button
                    className="btn btn-secondary w-100"
                    onClick={() => setStep(4)}
                  >
                    Atrás
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 6) {
    const isValid =
      booking.card_info.number.length >= 16 &&
      booking.card_info.expiry &&
      booking.card_info.cvv.length >= 3;

    return (
      <div className="min-vh-100 bg-primary p-3">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h1 className="text-white mb-1">Detalles de la Tarjeta</h1>
                  <p className="text-light mb-0">
                    Método: {booking.payment.method}
                  </p>
                </div>
                {/* <button
                  className="btn btn-light text-primary"
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={24} />
                </button> */}
              </div>

              <div className="card shadow-lg">
                <div className="card-body p-4">
                  <div className="card bg-dark text-white mb-4">
                    <div className="card-body">
                      <p className="small mb-2">NÚMERO DE TARJETA</p>
                      <p className="h5 font-monospace mb-4">
                        {booking.card_info.number
                          ? booking.card_info.number.replace(/(.{4})/g, "$1 ")
                          : "•••• •••• •••• ••••"}
                      </p>
                      <div className="d-flex justify-content-between">
                        <div>
                          <p className="small mb-1">VÁLIDA HASTA</p>
                          <p className="mb-0 font-monospace">
                            {booking.card_info.expiry || "MM/YY"}
                          </p>
                        </div>
                        <div>
                          <p className="small mb-1">CVV</p>
                          <p className="mb-0 font-monospace">
                            {showCardDetails
                              ? booking.card_info.cvv || "•••"
                              : "•••"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Número de Tarjeta
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg font-monospace"
                      placeholder="1234567890123456"
                      maxLength="16"
                      value={booking.card_info.number}
                      onChange={(e) =>
                        handleCardInfo(
                          "number",
                          e.target.value.replace(/\D/g, "")
                        )
                      }
                    />

                    <div className="row mt-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Fecha Vencimiento
                        </label>
                        <input
                          type="text"
                          className="form-control font-monospace"
                          placeholder="MM/YY"
                          maxLength="5"
                          value={booking.card_info.expiry}
                          onChange={(e) =>
                            handleCardInfo("expiry", e.target.value)
                          }
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">CVV</label>
                        <div className="input-group">
                          <input
                            type={showCardDetails ? "text" : "password"}
                            className="form-control font-monospace"
                            placeholder="123"
                            maxLength="3"
                            value={booking.card_info.cvv}
                            onChange={(e) =>
                              handleCardInfo(
                                "cvv",
                                e.target.value.replace(/\D/g, "")
                              )
                            }
                          />
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            onClick={() => setShowCardDetails(!showCardDetails)}
                          >
                            {showCardDetails ? (
                              <EyeOff size={20} />
                            ) : (
                              <Eye size={20} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <button
                        className="btn btn-secondary w-100"
                        onClick={() => setStep(5)}
                      >
                        Atrás
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        className="btn btn-success w-100"
                        onClick={processPayment}
                        disabled={!isValid}
                      >
                        Procesar Pago
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 7) {
    const confirmationNumber = Math.random()
      .toString(36)
      .substring(2, 11)
      .toUpperCase();

    const downloadPDF = async () => {
      try {
        const response = await fetch(
          "http://localhost:3001/api/generate-ticket",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              booking: booking,
              transactionId: confirmationNumber,
            }),
          }
        );

        if (!response.ok) {
          throw new Error("Error generando comprobante");
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = `boleto-${confirmationNumber}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (error) {
        alert("Error descargando comprobante. Intenta nuevamente.");
      }
    };

    return (
      <div className="min-vh-100 bg-success p-3 d-flex align-items-center">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8">
              <div className="card shadow-lg">
                <div className="card-body p-4 text-center">
                  <CheckCircle className="text-success mb-3" size={64} />
                  <h1 className="card-title h2 mb-2">Reserva Confirmada</h1>
                  <p className="text-muted mb-4">
                    Tu boleto ha sido procesado exitosamente
                  </p>

                  <div className="alert alert-success mb-4">
                    <p className="small mb-2">NÚMERO DE CONFIRMACIÓN</p>
                    <p className="h1 text-success font-monospace">
                      {confirmationNumber}
                    </p>
                  </div>

                  <div className="text-start mb-4">
                    <p>
                      <strong>Pasajero:</strong> {booking.passenger_info.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {booking.passenger_info.email}
                    </p>
                    <p>
                      <strong>Teléfono:</strong> {booking.passenger_info.phone}
                    </p>
                    <p>
                      <strong>Ruta:</strong> {booking.origin}{" "}
                      {booking.destination}
                    </p>
                    <p>
                      <strong>Fecha:</strong> {booking.date}
                    </p>
                    <p>
                      <strong>Asientos:</strong> {booking.seats.join(", ")}
                    </p>
                    <p>
                      <strong>Total Pagado:</strong> $
                      {booking.payment.amount.toLocaleString()} MXN
                    </p>
                  </div>

                  <div className="d-grid gap-2">
                    <button
                      className="btn btn-primary btn-lg"
                      onClick={downloadPDF}
                    >
                      Descargar Comprobante
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        setStep(1);
                        setBooking({
                          origin: "",
                          destination: "",
                          date: "",
                          seats: [],
                          passenger_info: { name: "", email: "", phone: "" },
                          payment: {},
                          card_info: { number: "", expiry: "", cvv: "" },
                        });
                      }}
                    >
                      Nueva Reserva
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default App;
