import Link from 'next/link';
import { BrandMark } from '@/assets/icons/BrandMark';
import { ROUTES } from '@/lib/constants/routes';

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-28 md:pb-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-1">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2.5 text-lg font-display font-semibold text-foreground"
            >
              <BrandMark className="w-6 h-6" />
              <span>ShareAPlate</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Neighborhood food-sharing network turning fresh surplus meals into shared abundance.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Community</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href={ROUTES.FOOD} className="hover:text-foreground transition-colors">
                  Browse Food Listings
                </Link>
              </li>
              <li>
                <Link href={ROUTES.NEARBY} className="hover:text-foreground transition-colors">
                  Nearby Discovery Map
                </Link>
              </li>
              <li>
                <Link href={ROUTES.DONATE} className="hover:text-foreground transition-colors">
                  Donate Surplus Food
                </Link>
              </li>
              <li>
                <Link href={ROUTES.REQUESTS} className="hover:text-foreground transition-colors">
                  Meal Requests
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Platform</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href={ROUTES.DASHBOARD} className="hover:text-foreground transition-colors">
                  Member Dashboard
                </Link>
              </li>
              <li>
                <Link href={ROUTES.IMPACT} className="hover:text-foreground transition-colors">
                  Impact & Sustainability
                </Link>
              </li>
              <li>
                <Link href={ROUTES.ABOUT} className="hover:text-foreground transition-colors">
                  About ShareAPlate
                </Link>
              </li>
              <li>
                <Link href={ROUTES.ADMIN} className="hover:text-foreground transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href={ROUTES.LOGIN} className="hover:text-foreground transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href={ROUTES.REGISTER} className="hover:text-foreground transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href={ROUTES.PROFILE} className="hover:text-foreground transition-colors">
                  Member Profile
                </Link>
              </li>
              <li>
                <a
                  href="mailto:hello@shareaplate.org"
                  className="hover:text-foreground transition-colors"
                >
                  hello@shareaplate.org
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} ShareAPlate. Built for zero-waste neighborhoods.</p>
          <div className="flex items-center gap-6">
            <Link href={ROUTES.ABOUT} className="hover:text-foreground transition-colors">
              Food Safety Guidelines
            </Link>
            <Link href={ROUTES.IMPACT} className="hover:text-foreground transition-colors">
              Community Impact Report
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
