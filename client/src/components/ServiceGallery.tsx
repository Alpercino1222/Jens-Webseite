import { Card, CardContent } from '@/components/ui/card';

const services = [
  {
    title: 'Gebäudereinigung',
    description: 'Wir bieten professionelle Gebäudereinigung für Innen- und Außenbereiche von Büros, Treppenhäusern und Gewerbeobjekten. Unterhalts-, Glas- und Grundreinigungen – zuverlässig und flexibel.',
    image: '/service-cleaning.jpg',
    imagePosition: 'object-top',
  },
  {
    title: 'Gartenpflege',
    description: 'Wir bieten fachgerechte Gartenpflege und professionelle Gartenbauarbeiten. Von der regelmäßigen Pflege bis zur Neugestaltung sorgen wir für gepflegte, ansprechende Grünflächen.',
    image: 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663234853310/ZDeuofHTbaQvyJAZ.jpeg',
    imagePosition: 'object-center',
  },
  {
    title: 'Rollrasen verlegen',
    description: 'Wir bieten die fachgerechte Rollrasenverlegung für private und gewerbliche Außenanlagen. Von der optimalen Bodenvorbereitung bis zur präzisen Verlegung sorgen wir für eine sofort belastbare Rasenfläche.',
    image: 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663234853310/TZfzsriZKQoFfovI.jpg',
    imagePosition: 'object-center',
  },
  {
    title: 'Entrümpelung',
    description: 'Wir bieten zuverlässige Entrümpelungen von Wohnungen, Häusern, Kellern und Gewerbeobjekten. Schnell, diskret und fachgerecht sorgen wir für Ordnung und eine besenreine Übergabe.',
    image: 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663234853310/ieAAoUDtfnQVTKst.png',
    imagePosition: 'object-center',
  },
];

export function ServiceGallery() {
  return (
    <section className="py-12 bg-accent/30">
      <div className="container">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Unsere Leistungen im Überblick
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Von der Gebäudereinigung bis zur Gartenpflege – wir sind Ihr zuverlässiger Partner für alle Dienstleistungen rund um Haus und Garten.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <Card key={service.title} className="overflow-hidden group hover:shadow-lg transition-shadow">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={service.image}
                  alt={service.title}
                  className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${service.imagePosition}`}
                />
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-foreground mb-1">{service.title}</h3>
                <p className="text-sm text-muted-foreground">{service.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
