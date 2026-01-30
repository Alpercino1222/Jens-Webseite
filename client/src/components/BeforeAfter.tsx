import { Card, CardContent } from '@/components/ui/card';

export function BeforeAfter() {
  return (
    <section className="py-12 bg-white">
      <div className="container">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Vorher / Nachher
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Überzeugen Sie sich selbst von der Qualität unserer Arbeit. 
            Hier sehen Sie ein Beispiel unserer Gartenpflege.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="overflow-hidden">
            <div className="relative">
              <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium z-10">
                Vorher
              </div>
              <img
                src="/vorher-new.jpg"
                alt="Garten vorher - verwildert"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                Verwilderte Grünflächen, ungleichmäßiger Bewuchs und fehlende Struktur prägten das Erscheinungsbild des Gartens.
              </p>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div className="relative">
              <div className="absolute top-4 left-4 bg-primary text-white px-3 py-1 rounded-full text-sm font-medium z-10">
                Nachher
              </div>
              <img
                src="/nachher-new.jpg"
                alt="Garten nachher - gepflegt"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                Durch fachgerechte Gartenpflege präsentiert sich die Fläche nun gepflegt, strukturiert und optisch aufgewertet – sauber geschnitten, harmonisch und einladend.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
