import { Star, Quote } from 'lucide-react';

interface Testimonial {
  name: string;
  location: string;
  service: string;
  text: string;
  rating: number;
}

const testimonials: Testimonial[] = [
  {
    name: "Familie Müller",
    location: "Sulzbach",
    service: "Gartenpflege",
    text: "Seit über einem Jahr kümmert sich J.Company um unseren Garten. Immer pünktlich, zuverlässig und die Arbeit ist erstklassig. Sehr empfehlenswert!",
    rating: 5,
  },
  {
    name: "Hausverwaltung Schmidt",
    location: "Sulzbach-Saar",
    service: "Gebäudereinigung",
    text: "Professionelle Treppenhausreinigung für unsere Mehrfamilienhäuser. Die Mieter sind sehr zufrieden und der Service ist immer flexibel.",
    rating: 5,
  },
  {
    name: "Thomas K.",
    location: "Schwalbach",
    service: "Entrümpelung",
    text: "Schnelle und saubere Haushaltsauflösung nach dem Umzug meiner Eltern. Faire Preise und freundlicher Kontakt. Gerne wieder!",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <div className="bg-gradient-to-b from-muted/30 to-background py-12 px-4 -mx-4 md:-mx-8 lg:-mx-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
            Das sagen unsere Kunden
          </h2>
          <p className="text-muted-foreground text-sm">
            Vertrauen Sie auf die Erfahrungen zufriedener Kunden aus der Region
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 md:gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-card rounded-xl p-5 shadow-sm border border-border/50 hover:shadow-md transition-shadow"
            >
              {/* Rating */}
              <div className="flex gap-0.5 mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>

              {/* Quote */}
              <div className="relative mb-4">
                <Quote className="absolute -top-1 -left-1 w-6 h-6 text-primary/20" />
                <p className="text-sm text-muted-foreground leading-relaxed pl-4">
                  {testimonial.text}
                </p>
              </div>

              {/* Author */}
              <div className="border-t pt-3 mt-auto">
                <p className="font-medium text-sm text-foreground">
                  {testimonial.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {testimonial.location} • {testimonial.service}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Trust indicators */}
        <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4 fill-yellow-400 text-yellow-400"
                />
              ))}
            </div>
            <span>5.0 Durchschnitt</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>100% Weiterempfehlung</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Regional verwurzelt</span>
          </div>
        </div>
      </div>
    </div>
  );
}
