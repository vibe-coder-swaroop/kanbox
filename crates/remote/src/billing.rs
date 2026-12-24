#[derive(Clone)]
pub struct BillingService {}

impl BillingService {
    pub fn new() -> Self {
        Self {}
    }

    pub fn is_configured(&self) -> bool {
        false
    }

    /// Billing isn't available in self-hosted builds, so there is never a provider.
    pub fn provider(&self) -> Option<std::convert::Infallible> {
        None
    }
}

impl Default for BillingService {
    fn default() -> Self {
        Self::new()
    }
}
