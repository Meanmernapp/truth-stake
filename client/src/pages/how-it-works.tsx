import { 
  Award,
  CheckCircle, 
  Shield, 
  BarChart,
  Link as LinkIcon,
  AlertTriangle,
  DollarSign,
  Brain
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function HowItWorks() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-primary mb-4">How DebateStake Works</h1>
          <p className="text-lg text-gray-600">
            Our AI-powered debate platform combines truthfulness verification with monetary incentives
            to promote high-quality, fact-based discourse.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="text-center">
            <CardHeader>
              <div className="flex justify-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <DollarSign className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle>Stake</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Place money behind your arguments to demonstrate confidence in their truthfulness and clarity.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="flex justify-center">
                <div className="bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <Brain className="h-8 w-8 text-secondary" />
                </div>
              </div>
              <CardTitle>Verify</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Our AI system verifies arguments for factual accuracy, logical coherence, and citation quality.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="flex justify-center">
                <div className="bg-success/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <Award className="h-8 w-8 text-success" />
                </div>
              </div>
              <CardTitle>Earn</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Earn rewards for verified arguments or lose stake for disputed claims, creating incentives for truth.
              </p>
            </CardContent>
          </Card>
        </div>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-primary mb-6">The Debate Process</h2>
          
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="md:w-1/3">
                <div className="bg-neutral rounded-lg p-6 flex items-center justify-center">
                  <div className="text-4xl font-bold text-primary">1</div>
                </div>
              </div>
              <div className="md:w-2/3">
                <h3 className="text-xl font-bold text-primary mb-2">Join or Create a Debate</h3>
                <p className="text-gray-600">
                  Browse active debates or create your own topic. Each debate has a clear motion, with users taking either the proponent (supporting) or opponent (challenging) side.
                </p>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="md:w-1/3">
                <div className="bg-neutral rounded-lg p-6 flex items-center justify-center">
                  <div className="text-4xl font-bold text-primary">2</div>
                </div>
              </div>
              <div className="md:w-2/3">
                <h3 className="text-xl font-bold text-primary mb-2">Submit Arguments with Stakes</h3>
                <p className="text-gray-600">
                  Make your case by submitting arguments with evidence and citations. Each argument requires a monetary stake, showing your confidence in its truthfulness. The minimum stake is $1, with no upper limit.
                </p>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="md:w-1/3">
                <div className="bg-neutral rounded-lg p-6 flex items-center justify-center">
                  <div className="text-4xl font-bold text-primary">3</div>
                </div>
              </div>
              <div className="md:w-2/3">
                <h3 className="text-xl font-bold text-primary mb-2">AI Verification Process</h3>
                <p className="text-gray-600">
                  Our AI system analyzes each argument and its citations for factual accuracy, logical coherence, and context completeness. Arguments are classified as verified, disputed, or pending further review.
                </p>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="md:w-1/3">
                <div className="bg-neutral rounded-lg p-6 flex items-center justify-center">
                  <div className="text-4xl font-bold text-primary">4</div>
                </div>
              </div>
              <div className="md:w-2/3">
                <h3 className="text-xl font-bold text-primary mb-2">Rewards and Penalties</h3>
                <p className="text-gray-600">
                  Verified arguments earn a 20% bonus on the staked amount. Disputed arguments lose 10% of the stake. The debate concludes when the time expires, with participants receiving their final rewards or penalties.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-primary mb-6">Verification Status Indicators</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-l-4 border-success">
              <CardHeader className="pb-2">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-success mr-2" />
                  <CardTitle className="text-lg">Verified</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Argument has been fact-checked and verified for accuracy. Claims are supported by credible sources and logical reasoning.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-l-4 border-yellow-500">
              <CardHeader className="pb-2">
                <div className="flex items-center">
                  <Shield className="h-5 w-5 text-yellow-600 mr-2" />
                  <CardTitle className="text-lg">Pending</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Argument is currently under review. The AI is analyzing the claims and their supporting evidence for verification.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-l-4 border-accent">
              <CardHeader className="pb-2">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-accent mr-2" />
                  <CardTitle className="text-lg">Disputed</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Argument contains inaccuracies, lacks proper context, or includes misleading information. A detailed explanation is provided.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-primary mb-6">Citation System</h2>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-gray-600 mb-4">
              Citations are crucial to the DebateStake platform. Each argument can include multiple citations to support claims:
            </p>
            
            <ul className="space-y-4 mb-6">
              <li className="flex items-start">
                <div className="bg-secondary text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">[1]</div>
                <div>
                  <h4 className="font-semibold text-primary">Number Format</h4>
                  <p className="text-sm text-gray-600">
                    Citations appear as numbered references in your text, linking to detailed source information.
                  </p>
                </div>
              </li>
              
              <li className="flex items-start">
                <div className="bg-secondary text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">[2]</div>
                <div>
                  <h4 className="font-semibold text-primary">Verification Process</h4>
                  <p className="text-sm text-gray-600">
                    Each citation is independently verified for source reliability, information accuracy, and contextual relevance.
                  </p>
                </div>
              </li>
              
              <li className="flex items-start">
                <div className="bg-secondary text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">[3]</div>
                <div>
                  <h4 className="font-semibold text-primary">Interactive Panel</h4>
                  <p className="text-sm text-gray-600">
                    Click on any citation number to highlight its source in the citations panel at the bottom of the page.
                  </p>
                </div>
              </li>
            </ul>
            
            <div className="bg-neutral p-4 rounded-lg flex items-center border border-gray-200">
              <LinkIcon className="h-5 w-5 text-secondary mr-3" />
              <div>
                <span className="font-medium">Pro Tip:</span> Use reputable academic journals, government sources, and established news outlets for the strongest citation verification scores.
              </div>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-primary mb-6">Rules and Guidelines</h2>
          
          <div className="space-y-4">
            <div className="p-4 border border-gray-200 rounded-lg">
              <h3 className="font-bold text-primary mb-2 flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Civil Discourse
              </h3>
              <p className="text-sm text-gray-600">
                Personal attacks, hate speech, and off-topic arguments are prohibited and will be removed.
              </p>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <h3 className="font-bold text-primary mb-2 flex items-center">
                <LinkIcon className="h-5 w-5 mr-2" />
                Citation Requirements
              </h3>
              <p className="text-sm text-gray-600">
                All factual claims should be supported by at least one verifiable citation. Arguments without citations will be marked as disputed.
              </p>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <h3 className="font-bold text-primary mb-2 flex items-center">
                <BarChart className="h-5 w-5 mr-2" />
                Stake Transparency
              </h3>
              <p className="text-sm text-gray-600">
                All stakes and rewards are publicly visible, creating accountability and showing confidence levels in arguments.
              </p>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <h3 className="font-bold text-primary mb-2 flex items-center">
                <DollarSign className="h-5 w-5 mr-2" />
                Minimum Stake
              </h3>
              <p className="text-sm text-gray-600">
                Each argument requires a minimum stake of $1. There is no maximum limit, allowing users to show confidence in their strongest arguments.
              </p>
            </div>
          </div>
        </section>

        <div className="bg-primary/5 rounded-lg p-6 text-center">
          <h2 className="text-2xl font-bold text-primary mb-4">Ready to Join the Debate?</h2>
          <p className="text-gray-600 mb-6">
            Put your knowledge and research skills to the test in our fact-based debate platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/active-debates" className="bg-secondary hover:bg-blue-600 text-white px-6 py-3 rounded-md inline-flex items-center justify-center">
              Browse Active Debates
            </a>
            <a href="/create-debate" className="border border-primary text-primary hover:bg-primary/5 px-6 py-3 rounded-md inline-flex items-center justify-center">
              Start a New Debate
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
