import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Users,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  Dumbbell,
  Waves,
  Target,
  Crown,
} from "lucide-react";

export default function HomePage() {
  const facilities = [
    {
      icon: <Target className="h-8 w-8 text-blue-600" />,
      title: "Tennis Courts",
      description:
        "Professional tennis courts with modern lighting and surface",
    },
    {
      icon: <Target className="h-8 w-8 text-green-600" />,
      title: "Squash Courts",
      description: "Indoor squash courts for competitive and recreational play",
    },
    {
      icon: <Dumbbell className="h-8 w-8 text-purple-600" />,
      title: "Gymnasium",
      description: "Fully equipped gymnasium for fitness and sports activities",
    },
    {
      icon: <Waves className="h-8 w-8 text-cyan-600" />,
      title: "Swimming Pool",
      description: "Olympic-size swimming pool for training and leisure",
    },
  ];

  const membershipTypes = [
    {
      type: "Daily",
      price: "5,000 RWF",
      duration: "1 Day",
      features: [
        "Access to all facilities",
        "Guest privileges",
        "Basic amenities",
      ],
    },
    {
      type: "Monthly",
      price: "50,000 RWF",
      duration: "30 Days",
      features: [
        "Unlimited access",
        "Court booking priority",
        "Locker rental",
        "Guest passes",
      ],
    },
    {
      type: "Yearly",
      price: "500,000 RWF",
      duration: "365 Days",
      features: [
        "All monthly benefits",
        "VIP locker",
        "Free guest passes",
        "Event invitations",
        "Personal training discount",
      ],
      popular: true,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-green-700 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-24">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <Crown className="h-12 w-12 text-yellow-400 mr-4" />
              <h1 className="text-5xl md:text-7xl font-bold">
                Cercle Sportif de Kigali
              </h1>
            </div>
            <div className="text-2xl md:text-3xl font-light mb-8 text-blue-100">
              (CSK)
            </div>
            <p className="text-xl md:text-2xl mb-12 max-w-3xl mx-auto leading-relaxed">
              Rwanda's Premier Sports Club - Where Excellence Meets Tradition
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/sign-up">
                <Button
                  size="lg"
                  className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-8 py-4 text-lg"
                >
                  <Users className="mr-2 h-5 w-5" />
                  Become a Member
                </Button>
              </Link>
              <Link href="/client">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-blue hover:bg-white hover:text-blue-900 px-8 py-4 text-lg"
                >
                  <Clock className="mr-2 h-5 w-5" />
                  Member Portal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              World-Class Facilities
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experience the finest sports facilities in Rwanda with modern
              equipment and professional standards
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {facilities.map((facility, index) => (
              <Card
                key={index}
                className="text-center hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    {facility.icon}
                  </div>
                  <CardTitle className="text-xl">{facility.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{facility.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Membership Options
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose the membership that fits your lifestyle and sporting needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {membershipTypes.map((membership, index) => (
              <Card
                key={index}
                className={`relative ${membership.popular ? "border-2 border-blue-500 shadow-xl" : ""}`}
              >
                {membership.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl">{membership.type}</CardTitle>
                  <div className="text-3xl font-bold text-blue-600 my-4">
                    {membership.price}
                  </div>
                  <CardDescription className="text-lg">
                    {membership.duration}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {membership.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full mt-6 ${membership.popular ? "bg-blue-600 hover:bg-blue-700" : ""}`}
                  >
                    Choose {membership.type}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-4xl font-bold mb-8">Visit CSK Today</h2>
              <p className="text-xl text-gray-300 mb-8">
                Experience the finest sports club in Rwanda. Our doors are open
                to welcome new members and guests.
              </p>

              <div className="space-y-6">
                <div className="flex items-center">
                  <MapPin className="h-6 w-6 text-blue-400 mr-4" />
                  <div>
                    <p className="font-semibold">Location</p>
                    <p className="text-gray-300">Kigali, Rwanda</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Phone className="h-6 w-6 text-blue-400 mr-4" />
                  <div>
                    <p className="font-semibold">Phone</p>
                    <p className="text-gray-300">+250 788 123 456</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Mail className="h-6 w-6 text-blue-400 mr-4" />
                  <div>
                    <p className="font-semibold">Email</p>
                    <p className="text-gray-300">info@csk.rw</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Clock className="h-6 w-6 text-blue-400 mr-4" />
                  <div>
                    <p className="font-semibold">Operating Hours</p>
                    <p className="text-gray-300">
                      Monday - Sunday: 6:00 AM - 10:00 PM
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">
                    Get Started Today
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Ready to join CSK? Contact us or visit our reception desk.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Link href="/sign-up">
                    <Button
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      size="lg"
                    >
                      <Users className="mr-2 h-5 w-5" />
                      Register as Member
                    </Button>
                  </Link>
                  <Link href="/client">
                    <Button
                      variant="outline"
                      className="w-full border-gray-600 text-white hover:bg-gray-700"
                      size="lg"
                    >
                      <Calendar className="mr-2 h-5 w-5" />
                      Book Facilities
                    </Button>
                  </Link>
                  <Link href="/csk">
                    <Button
                      variant="outline"
                      className="w-full border-gray-600 text-white hover:bg-gray-700"
                      size="lg"
                    >
                      <Trophy className="mr-2 h-5 w-5" />
                      Staff Portal
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
