import { defineMessages } from 'react-intl';

const messages = defineMessages({
  // Help Panel header
  chatWithAssistant: {
    id: 'helpPanel.header.chatWithAssistant',
    defaultMessage: 'Chat with an assistant',
  },
  statusPage: {
    id: 'helpPanel.header.statusPage',
    defaultMessage: 'Red Hat status page',
  },
  statusPageTooltip: {
    id: 'helpPanel.header.statusPageTooltip',
    defaultMessage: 'Check the status of Red Hat products and services',
  },
  apiDocumentation: {
    id: 'helpPanel.header.apiDocumentation',
    defaultMessage: 'API documentation',
  },
  quickstartTabTitle: {
    id: 'helpPanel.tab.quickstart',
    defaultMessage: 'Quick start',
  },

  // Search Panel
  searchPanelDescription: {
    id: 'helpPanel.search.description',
    defaultMessage:
      'Find documentation, quick starts, API documentation, knowledgebase articles, and open support tickets.',
  },
  searchPanelPlaceholder: {
    id: 'helpPanel.search.placeholder',
    defaultMessage: 'Search for topics, products, use cases, etc.',
  },
  searchPanelRecentSearch: {
    id: 'helpPanel.search.recentSearch',
    defaultMessage: 'Recent search queries',
  },
  searchPanelRecommendedContent: {
    id: 'helpPanel.search.recommendedContent',
    defaultMessage: 'Recommended content',
  },
  clearSearchHistoryText: {
    id: 'helpPanel.search.clearSearchHistory',
    defaultMessage: 'Clear search history',
  },
  noRecentSearchesText: {
    id: 'helpPanel.search.noRecentSearches',
    defaultMessage: 'No recent searches',
  },
  searchResultsHeader: {
    id: 'helpPanel.search.searchResultsHeader',
    defaultMessage: 'Search results',
  },
  noResultsFoundTitle: {
    id: 'helpPanel.search.noResultsFoundTitle',
    defaultMessage: 'No results found',
  },
  noResultsFoundDescription: {
    id: 'helpPanel.search.noResultsFoundDescription',
    defaultMessage:
      'Try adjusting your search terms or browse the different content types.',
  },
  searchResultSingular: {
    id: 'helpPanel.search.resultSingular',
    defaultMessage: 'result',
  },
  searchResultPlural: {
    id: 'helpPanel.search.resultPlural',
    defaultMessage: 'results',
  },

  // Learn Panel
  learnPanelDescription: {
    id: 'helpPanel.learn.description',
    defaultMessage:
      'Find product documentation, quick starts, learning paths, and more. For a more detailed view, browse the',
  },
  allLearningCatalogLinkText: {
    id: 'helpPanel.learn.allLearningCatalogLink',
    defaultMessage: 'All Learning Catalog',
  },
  contentTypeLabel: {
    id: 'helpPanel.learn.contentTypeLabel',
    defaultMessage: 'Content type',
  },
  showBookmarkedOnlyLabel: {
    id: 'helpPanel.learn.showBookmarkedOnly',
    defaultMessage: 'Show bookmarked only',
  },
  clearAllFiltersButtonText: {
    id: 'helpPanel.learn.clearAllFilters',
    defaultMessage: 'Clear all filters',
  },
  learningResourcesCountLabel: {
    id: 'helpPanel.learn.resourcesCount',
    defaultMessage: 'Learning resources',
  },
  allToggleText: {
    id: 'helpPanel.common.allToggle',
    defaultMessage: 'All',
  },
  noLearningResourcesMessage: {
    id: 'helpPanel.learn.noResourcesFound',
    defaultMessage: 'No learning resources found matching your criteria.',
  },

  // API Panel
  apiPanelDescription: {
    id: 'helpPanel.api.description',
    defaultMessage:
      'Browse the APIs for Hybrid Cloud Console services. See full API documentation on the',
  },
  apiDocumentationCatalogLinkText: {
    id: 'helpPanel.api.documentationCatalogLink',
    defaultMessage: 'API Documentation Catalog',
  },
  apiDocumentationCountLabel: {
    id: 'helpPanel.api.documentationCount',
    defaultMessage: 'API Documentation',
  },
  noApiDocsMessage: {
    id: 'helpPanel.api.noDocsFound',
    defaultMessage: 'No API documentation found matching your criteria.',
  },
  apiSearchPlaceholder: {
    id: 'helpPanel.api.searchPlaceholder',
    defaultMessage: 'Search API documentation',
  },

  // Support Panel
  noOpenSupportCasesTitle: {
    id: 'helpPanel.support.noOpenCasesTitle',
    defaultMessage: 'No open support cases',
  },
  noSupportCasesMessage: {
    id: 'helpPanel.support.noOpenCasesMessage',
    defaultMessage: "We can't find any active support cases opened by you.",
  },
  openSupportCaseButtonText: {
    id: 'helpPanel.support.openSupportCaseButton',
    defaultMessage: 'Open a support case',
  },
  supportPanelDescription: {
    id: 'helpPanel.support.description',
    defaultMessage:
      'Quickly see the status on all of your open support cases. To manage support cases or open a new one, visit the',
  },
  customerPortalLinkText: {
    id: 'helpPanel.support.customerPortalLink',
    defaultMessage: 'Customer Portal',
  },
  supportCasesTableTitle: {
    id: 'helpPanel.support.casesTableTitle',
    defaultMessage: 'My open support cases',
  },

  // Knowledge Base Panel
  knowledgeBaseTitle: {
    id: 'helpPanel.kb.title',
    defaultMessage: 'Knowledgebase',
  },
  kbPanelDescription: {
    id: 'helpPanel.kb.description',
    defaultMessage:
      'Find knowledgebase articles. See all knowledgebase and support content on the',
  },
  kbPanelSearchPlaceholder: {
    id: 'helpPanel.kb.searchPlaceholder',
    defaultMessage: 'Search knowledgebase articles',
  },
  kbArticlesCountLabel: {
    id: 'helpPanel.kb.articlesCount',
    defaultMessage: 'Knowledgebase articles',
  },
  noKbArticlesMessage: {
    id: 'helpPanel.kb.noArticlesFound',
    defaultMessage: 'No knowledgebase articles found matching your criteria.',
  },

  // Virtual Assistant Panel
  virtualAssistantNotAvailable: {
    id: 'helpPanel.va.notAvailable',
    defaultMessage:
      'Virtual Assistant is temporarily unavailable. Please try again later.',
  },

  // Content Types
  contentTypeDocumentation: {
    id: 'helpPanel.contentType.documentation',
    defaultMessage: 'Documentation',
  },
  contentTypeQuickstarts: {
    id: 'helpPanel.contentType.quickstarts',
    defaultMessage: 'Quick starts',
  },
  contentTypeLearningPaths: {
    id: 'helpPanel.contentType.learningPaths',
    defaultMessage: 'Learning paths',
  },
  contentTypeOther: {
    id: 'helpPanel.contentType.other',
    defaultMessage: 'Other',
  },
  clearAllFiltersText: {
    id: 'helpPanel.filters.clearAll',
    defaultMessage: 'Clear all filters',
  },

  // Search Result Item breadcrumbs
  breadcrumbLearn: {
    id: 'helpPanel.breadcrumb.learn',
    defaultMessage: 'Learn',
  },
  breadcrumbApis: {
    id: 'helpPanel.breadcrumb.apis',
    defaultMessage: 'APIs',
  },
  breadcrumbApiDocumentation: {
    id: 'helpPanel.breadcrumb.apiDocumentation',
    defaultMessage: 'API documentation',
  },
  breadcrumbKnowledgeBase: {
    id: 'helpPanel.breadcrumb.knowledgeBase',
    defaultMessage: 'Knowledge base',
  },
  breadcrumbKnowledgeBaseArticles: {
    id: 'helpPanel.breadcrumb.knowledgeBaseArticles',
    defaultMessage: 'Knowledge base articles',
  },
  breadcrumbSupport: {
    id: 'helpPanel.breadcrumb.support',
    defaultMessage: 'Support',
  },
  breadcrumbSupportTickets: {
    id: 'helpPanel.breadcrumb.supportTickets',
    defaultMessage: 'Support tickets',
  },
  breadcrumbHybridCloudService: {
    id: 'helpPanel.breadcrumb.hybridCloudService',
    defaultMessage: 'Hybrid Cloud Console service',
  },

  // Recommended content
  noRecommendedContentMessage: {
    id: 'helpPanel.recommendedContent.noContent',
    defaultMessage: 'No recommended content available',
  },
  filterByScopeAriaLabel: {
    id: 'helpPanel.recommendedContent.filterByScope',
    defaultMessage: 'Filter by scope',
  },
  searchScopeToggleAriaLabel: {
    id: 'helpPanel.search.scopeToggleAriaLabel',
    defaultMessage: 'Filter search results by scope',
  },

  // Feedback Panel
  feedback: {
    id: 'helpPanel.feedback.title',
    defaultMessage: 'Feedback',
  },
  tellAboutExperience: {
    id: 'helpPanel.feedback.tellAboutExperience',
    defaultMessage: 'Tell us about your experience',
  },
  helpUsImproveHCC: {
    id: 'helpPanel.feedback.helpUsImprove',
    defaultMessage:
      'Help us improve the Red Hat Hybrid Cloud Console by sharing your experience. For urgent issues, {supportLink}.',
  },
  shareFeedback: {
    id: 'helpPanel.feedback.shareFeedback',
    defaultMessage: 'Share general feedback',
  },
  shareFeedbackDescription: {
    id: 'helpPanel.feedback.shareFeedbackDescription',
    defaultMessage:
      'Share your feedback with us! Do not include any personal information or other sensitive information.',
  },
  shareFeedbackTabTitle: {
    id: 'helpPanel.feedback.shareFeedbackTabTitle',
    defaultMessage: 'Share feedback',
  },
  howIsConsoleExperience: {
    id: 'helpPanel.feedback.howIsExperience',
    defaultMessage: 'What has your console experience been like so far?',
  },
  reportABug: {
    id: 'helpPanel.feedback.reportBug',
    defaultMessage: 'Report a bug',
  },
  describeBugUrgentCases: {
    id: 'helpPanel.feedback.describeBug',
    defaultMessage:
      'Describe the bug you encountered. Include where it is located and what action caused it.',
  },
  openSupportCase: {
    id: 'helpPanel.feedback.openSupportCase',
    defaultMessage: 'Open support case',
  },
  getSupport: {
    id: 'helpPanel.feedback.getSupport',
    defaultMessage: 'Get technical help from Red Hat Support.',
  },
  informRedhatDirection: {
    id: 'helpPanel.feedback.informDirection',
    defaultMessage: 'Inform the direction of Red Hat',
  },
  researchOpportunities: {
    id: 'helpPanel.feedback.researchOpportunities',
    defaultMessage:
      'Learn about opportunities to share your feedback with our User Research Team.',
  },
  shareYourFeedback: {
    id: 'helpPanel.feedback.shareYourFeedback',
    defaultMessage: 'Share your feedback',
  },
  submitFeedback: {
    id: 'helpPanel.feedback.submitFeedback',
    defaultMessage: 'Submit feedback',
  },
  feedbackPlaceholder: {
    id: 'helpPanel.feedback.placeholder',
    defaultMessage: 'Add your general feedback here',
  },
  bugReportPlaceholder: {
    id: 'helpPanel.feedback.bugReportPlaceholder',
    defaultMessage: 'Share the details of the bug here',
  },
  feedbackAriaLabel: {
    id: 'helpPanel.feedback.ariaLabel',
    defaultMessage: 'Feedback text',
  },
  emailUnavailable: {
    id: 'helpPanel.feedback.emailUnavailable',
    defaultMessage: 'Unable to load email',
  },
  loadingEmail: {
    id: 'helpPanel.feedback.loadingEmail',
    defaultMessage: 'Loading...',
  },
  weNeverSharePersonalInformation: {
    id: 'helpPanel.feedback.weNeverShareInfo',
    defaultMessage: 'We never share your personal information.',
  },
  joinMailingList: {
    id: 'helpPanel.feedback.joinMailingList',
    defaultMessage: 'Join mailing list',
  },
  informDirectionDescription: {
    id: 'helpPanel.feedback.informDirectionDescription',
    defaultMessage:
      'By participating in feedback sessions, usability tests, and interviews with our',
  },
  userResearchTeam: {
    id: 'helpPanel.feedback.userResearchTeam',
    defaultMessage: 'User Research Team',
  },
  directInfluence: {
    id: 'helpPanel.feedback.directInfluence',
    defaultMessage:
      ", your feedback will directly influence the future of Red Hat's products. Opt in below to hear about future research opportunities via email.",
  },
  feedbackSent: {
    id: 'helpPanel.feedback.feedbackSent',
    defaultMessage: 'Feedback shared successfully',
  },
  thankYouForFeedback: {
    id: 'helpPanel.feedback.thankYouForFeedback',
    defaultMessage:
      'Thank you, we appreciate your feedback and will review it as soon as possible.',
  },
  bugReported: {
    id: 'helpPanel.feedback.bugReported',
    defaultMessage: 'Bug successfully reported',
  },
  responseSent: {
    id: 'helpPanel.feedback.responseSent',
    defaultMessage: "You've been added to the mailing list",
  },
  thankYouForInterest: {
    id: 'helpPanel.feedback.thankYouForInterest',
    defaultMessage:
      "Thanks for expressing interest in user research with Red Hat. We'll send you an email if a study is occurring for which you'd be a good fit.",
  },
  somethingWentWrong: {
    id: 'helpPanel.feedback.somethingWentWrong',
    defaultMessage: 'Something went wrong',
  },
  problemProcessingRequest: {
    id: 'helpPanel.feedback.problemProcessingRequest',
    defaultMessage:
      'We had a problem processing your request. You can reach out to',
  },
  redHatSupport: {
    id: 'helpPanel.feedback.redHatSupport',
    defaultMessage: 'Red Hat support',
  },
  submitOnlyInStageProd: {
    id: 'helpPanel.feedback.submitOnlyInStageProd',
    defaultMessage:
      'Feedback can only be submitted in prod and stage environments.',
  },
  email: {
    id: 'helpPanel.feedback.email',
    defaultMessage: 'Email',
  },
  back: {
    id: 'helpPanel.feedback.back',
    defaultMessage: 'Back',
  },
  cancel: {
    id: 'helpPanel.feedback.cancel',
    defaultMessage: 'Cancel',
  },
  close: {
    id: 'helpPanel.feedback.close',
    defaultMessage: 'Close',
  },
  feedbackType: {
    id: 'helpPanel.feedback.type.feedback',
    defaultMessage: 'Feedback',
  },
  bugType: {
    id: 'helpPanel.feedback.type.bug',
    defaultMessage: 'Bug',
  },
  researchOpportunitiesType: {
    id: 'helpPanel.feedback.type.researchOpportunities',
    defaultMessage: '[Research Opportunities]',
  },
  openSupportCaseText: {
    id: 'helpPanel.feedback.openSupportCaseText',
    defaultMessage: 'open a support case',
  },
  shareMoreFeedback: {
    id: 'helpPanel.feedback.shareMoreFeedback',
    defaultMessage: 'Share more feedback',
  },
  breadcrumbShareFeedback: {
    id: 'helpPanel.feedback.breadcrumbShareFeedback',
    defaultMessage: 'Share feedback',
  },
  unbookmarkLearningResource: {
    id: 'helpPanel.search.unbookmarkLearningResource',
    defaultMessage: 'Unbookmark learning resource',
  },
  bookmarkLearningResource: {
    id: 'helpPanel.search.bookmarkLearningResource',
    defaultMessage: 'Bookmark learning resource',
  },
  unfavoriteService: {
    id: 'helpPanel.search.unfavoriteService',
    defaultMessage: 'Unfavorite {title}',
  },
  favoriteService: {
    id: 'helpPanel.search.favoriteService',
    defaultMessage: 'Favorite {title}',
  },

  // Catalog Header
  catalogHeaderTitle: {
    id: 'catalog.header.title',
    defaultMessage: 'Learning resources',
  },
  catalogHeaderDescription: {
    id: 'catalog.header.description',
    defaultMessage:
      'Get quick access to documentation, quick starts, learning paths, and more related to {bundleTitle}. For all learning resources across the Hybrid Cloud Console, browse the <a>All Learning catalog</a>.',
  },
});

export default messages;

// User-facing JSX strings guarded by the i18n lint rule.
export const literalMessages = defineMessages({
  addCardsToTheLearningResourcesSpacesWithin1d515: {
    id: 'learningResources.addCardsToTheLearningResourcesSpacesWithin1d515',
    defaultMessage:
      'Add cards to the learning resources spaces within console.redhat.com. {element1}',
  },
  editMultipleResources8dfb5: {
    id: 'learningResources.editMultipleResources8dfb5',
    defaultMessage: 'Edit multiple resources{value1}',
  },
  loadingb04ba: {
    id: 'learningResources.loadingb04ba',
    defaultMessage: 'Loading...',
  },
  editLearningResourcese4fc3: {
    id: 'learningResources.editLearningResourcese4fc3',
    defaultMessage: 'Edit learning resources',
  },
  addNewLearningResourceb22f1: {
    id: 'learningResources.addNewLearningResourceb22f1',
    defaultMessage: 'Add new learning resource',
  },
  creatorModea9284: {
    id: 'learningResources.creatorModea9284',
    defaultMessage: 'Creator mode',
  },
  singleResource0a2b4: {
    id: 'learningResources.singleResource0a2b4',
    defaultMessage: 'Single resource',
  },
  noBookmarkedResourcesYetClickTheIconToe0012: {
    id: 'learningResources.noBookmarkedResourcesYetClickTheIconToe0012',
    defaultMessage:
      'No bookmarked resources yet. Click the {element1}icon to pin it to your bookmarks here.',
  },
  bookmarks2a0e0: {
    id: 'learningResources.bookmarks2a0e0',
    defaultMessage: '{element1}Bookmarks',
  },
  documentation9e9cf: {
    id: 'learningResources.documentation9e9cf',
    defaultMessage: 'Documentation',
  },
  technicalInformationForUsingTheServicefa6b1: {
    id: 'learningResources.technicalInformationForUsingTheServicefa6b1',
    defaultMessage: 'Technical information for using the service',
  },
  quickStarts7912f: {
    id: 'learningResources.quickStarts7912f',
    defaultMessage: 'Quick starts',
  },
  stepByStepInstructionsAndTasksd5361: {
    id: 'learningResources.stepByStepInstructionsAndTasksd5361',
    defaultMessage: 'Step-by-step instructions and tasks',
  },
  learningPathsbe81c: {
    id: 'learningResources.learningPathsbe81c',
    defaultMessage: 'Learning paths',
  },
  collectionsOfLearningMaterialsContributingToACommon7fa6d: {
    id: 'learningResources.collectionsOfLearningMaterialsContributingToACommon7fa6d',
    defaultMessage:
      'Collections of learning materials contributing to a common use case',
  },
  otherContentTypes56465: {
    id: 'learningResources.otherContentTypes56465',
    defaultMessage: 'Other content types',
  },
  tutorialsVideosEBooksAndMoreToHelp6c1c1: {
    id: 'learningResources.tutorialsVideosEBooksAndMoreToHelp6c1c1',
    defaultMessage:
      'Tutorials, videos, e-books, and more to help you build your skills',
  },
  filterByKeywords17367: {
    id: 'learningResources.filterByKeywords17367',
    defaultMessage: 'Filter by keywords...',
  },
  youDonTHaveAnyBookmarkedLearningResourcesa6417: {
    id: 'learningResources.youDonTHaveAnyBookmarkedLearningResourcesa6417',
    defaultMessage:
      "You don't have any bookmarked learning resources. Click the icon in cards on the 'All learning resources' tab to bookmark a resource.",
  },
  goToTheAllLearningResourcesTabf13f9: {
    id: 'learningResources.goToTheAllLearningResourcesTabf13f9',
    defaultMessage: "Go to the 'All learning resources' tab",
  },
  noResourcesBookmarkedce63a: {
    id: 'learningResources.noResourcesBookmarkedce63a',
    defaultMessage: 'No resources bookmarked',
  },
  findByName7158e: {
    id: 'learningResources.findByName7158e',
    defaultMessage: 'Find by name ...',
  },
  filterMenuToggle9e506: {
    id: 'learningResources.filterMenuToggle9e506',
    defaultMessage: 'Filter menu toggle',
  },
  allLearningResources12781: {
    id: 'learningResources.allLearningResources12781',
    defaultMessage: 'All learning resources',
  },
  seeLearningResourcesForServicesAndFeaturesAcrossff10a: {
    id: 'learningResources.seeLearningResourcesForServicesAndFeaturesAcrossff10a',
    defaultMessage:
      'See learning resources for services and features across the Hybrid Cloud Console. Find additional resources on {element1}, {element2}, and on {element3}.',
  },
  learningResourcesIcon79ddc: {
    id: 'learningResources.learningResourcesIcon79ddc',
    defaultMessage: 'Learning resources icon',
  },
  unbookmarkLearningResourcebab7f: {
    id: 'learningResources.unbookmarkLearningResourcebab7f',
    defaultMessage: 'Unbookmark learning resource',
  },
  bookmarkLearningResource1c299: {
    id: 'learningResources.bookmarkLearningResource1c299',
    defaultMessage: 'Bookmark learning resource',
  },
  allLearningResources99972: {
    id: 'learningResources.allLearningResources99972',
    defaultMessage: 'All learning resources ({value1})',
  },
  myBookmarkedResourcesb7007: {
    id: 'learningResources.myBookmarkedResourcesb7007',
    defaultMessage: 'My bookmarked resources ({value1})',
  },
  tabfe06e: { id: 'learningResources.tabfe06e', defaultMessage: 'Tab' },
  regiona94a5: {
    id: 'learningResources.regiona94a5',
    defaultMessage: 'region',
  },
  tabe9746: { id: 'learningResources.tabe9746', defaultMessage: 'tab' },
  alld87c4: { id: 'learningResources.alld87c4', defaultMessage: 'all' },
  reftabresources74254: {
    id: 'learningResources.reftabresources74254',
    defaultMessage: 'refTabResources',
  },
  bookmarks6f48b: {
    id: 'learningResources.bookmarks6f48b',
    defaultMessage: 'bookmarks',
  },
  reftabbookmarks56836: {
    id: 'learningResources.reftabbookmarks56836',
    defaultMessage: 'refTabBookmarks',
  },
  helpc47ae: { id: 'learningResources.helpc47ae', defaultMessage: 'Help' },
  virtualAssistant5d9e3: {
    id: 'learningResources.virtualAssistant5d9e3',
    defaultMessage: 'Virtual Assistant',
  },
  filterByScope4004a: {
    id: 'learningResources.filterByScope4004a',
    defaultMessage: 'Filter by scope',
  },
  apiResources51f29: {
    id: 'learningResources.apiResources51f29',
    defaultMessage: 'API resources',
  },
  knowledgebaseArticles7980e: {
    id: 'learningResources.knowledgebaseArticles7980e',
    defaultMessage: 'Knowledgebase articles',
  },
  minutes20255: {
    id: 'learningResources.minutes20255',
    defaultMessage: '{value1} • {value2} minutes',
  },
  removeBookmark7da72: {
    id: 'learningResources.removeBookmark7da72',
    defaultMessage: 'Remove bookmark',
  },
  addBookmark5e57a: {
    id: 'learningResources.addBookmark5e57a',
    defaultMessage: 'Add bookmark',
  },
  learningResources3ffcb: {
    id: 'learningResources.learningResources3ffcb',
    defaultMessage: 'Learning resources',
  },
  unableToLoadQuickstartContentfdff8: {
    id: 'learningResources.unableToLoadQuickstartContentfdff8',
    defaultMessage: 'Unable to load quickstart content.',
  },
  loadingQuickstart93afb: {
    id: 'learningResources.loadingQuickstart93afb',
    defaultMessage: 'Loading quickstart',
  },
  menu252a2: { id: 'learningResources.menu252a2', defaultMessage: 'menu' },
  clearSearchHistory99a73: {
    id: 'learningResources.clearSearchHistory99a73',
    defaultMessage: 'Clear search history',
  },
  recentSearchQueriesf296b: {
    id: 'learningResources.recentSearchQueriesf296b',
    defaultMessage: 'Recent search queries',
  },
  recommendedContent489fd: {
    id: 'learningResources.recommendedContent489fd',
    defaultMessage: 'Recommended content',
  },
  searchResults0144d: {
    id: 'learningResources.searchResults0144d',
    defaultMessage: 'Search results',
  },
  addDocumentationQuickstartsLearningPathsAndMoreTo12edd: {
    id: 'learningResources.addDocumentationQuickstartsLearningPathsAndMoreTo12edd',
    defaultMessage:
      'Add documentation, quickstarts, learning paths, and more to your bookmarks for easy access in the future.',
  },
  viewAllLearningResources53c36: {
    id: 'learningResources.viewAllLearningResources53c36',
    defaultMessage: 'View all learning resources',
  },
  noBookmarkedLearningResources4cfef: {
    id: 'learningResources.noBookmarkedLearningResources4cfef',
    defaultMessage: 'No bookmarked learning resources',
  },
  array10700: { id: 'learningResources.array10700', defaultMessage: 'Array' },
  jumpToSection15c71: {
    id: 'learningResources.jumpToSection15c71',
    defaultMessage: 'Jump to section',
  },
  thisWillPullRequestForToTheQuickstarts779af: {
    id: 'learningResources.thisWillPullRequestForToTheQuickstarts779af',
    defaultMessage:
      'This will {isUpdate, select, 1 {update the existing} other {submit a}} pull request for {resourceName} to the quickstarts repository.{isUpdate, select, 1 { Changes are force-pushed to the same branch; a second PR is not opened.} other { The PR will be checked against existing quickstarts to determine if this is a new submission or an update.}}',
  },
  toKeepTheOriginalFolderSetTheResource6414c: {
    id: 'learningResources.toKeepTheOriginalFolderSetTheResource6414c',
    defaultMessage:
      '{value1} To keep the original folder, set the resource ID back to {element2}.',
  },
  submittingPullRequest464eb: {
    id: 'learningResources.submittingPullRequest464eb',
    defaultMessage: 'Submitting pull request...',
  },
  confirm04a21: {
    id: 'learningResources.confirm04a21',
    defaultMessage: 'Confirm',
  },
  retry9f5cd: { id: 'learningResources.retry9f5cd', defaultMessage: 'Retry' },
  updatePullRequest9cade: {
    id: 'learningResources.updatePullRequest9cade',
    defaultMessage: 'Update Pull Request',
  },
  createPullRequest64c12: {
    id: 'learningResources.createPullRequest64c12',
    defaultMessage: 'Create Pull Request',
  },
  pullRequestUpdated09379: {
    id: 'learningResources.pullRequestUpdated09379',
    defaultMessage: 'Pull Request Updated',
  },
  pullRequestCreated99d17: {
    id: 'learningResources.pullRequestCreated99d17',
    defaultMessage: 'Pull Request Created',
  },
  pullRequestFailed26edb: {
    id: 'learningResources.pullRequestFailed26edb',
    defaultMessage: 'Pull Request Failed',
  },
  thisRenamesTheResource3ef6f: {
    id: 'learningResources.thisRenamesTheResource3ef6f',
    defaultMessage: 'This renames the resource',
  },
  thisCreatesASeparateResourcecc77c: {
    id: 'learningResources.thisCreatesASeparateResourcecc77c',
    defaultMessage: 'This creates a separate resource',
  },
  prUpdatedSuccessfully55bbd: {
    id: 'learningResources.prUpdatedSuccessfully55bbd',
    defaultMessage: 'PR updated successfully',
  },
  prCreatedSuccessfully8ccc4: {
    id: 'learningResources.prCreatedSuccessfully8ccc4',
    defaultMessage: 'PR created successfully',
  },
  failedToUpdatePr37a93: {
    id: 'learningResources.failedToUpdatePr37a93',
    defaultMessage: 'Failed to update PR',
  },
  failedToCreatePr34c93: {
    id: 'learningResources.failedToCreatePr34c93',
    defaultMessage: 'Failed to create PR',
  },
  closebbfa7: { id: 'learningResources.closebbfa7', defaultMessage: 'Close' },
  cancel77dfd: {
    id: 'learningResources.cancel77dfd',
    defaultMessage: 'Cancel',
  },
  livePreview7f988: {
    id: 'learningResources.livePreview7f988',
    defaultMessage: 'Live {value1} preview',
  },
  filesSuccessfullyGeneratede99cf: {
    id: 'learningResources.filesSuccessfullyGeneratede99cf',
    defaultMessage: 'Files successfully generated!',
  },
  downloadTheseFilesOrSubmitThemDirectlyAs1844c: {
    id: 'learningResources.downloadTheseFilesOrSubmitThemDirectlyAs1844c',
    defaultMessage:
      'Download these files or submit them directly as a pull request.',
  },
  downloadTheseFilesAndUseThemToCreatedcbd4: {
    id: 'learningResources.downloadTheseFilesAndUseThemToCreatedcbd4',
    defaultMessage:
      'Download these files and use them to create the learning resource PR in the {element1}.',
  },
  downloadAllFilesed9d8: {
    id: 'learningResources.downloadAllFilesed9d8',
    defaultMessage: 'Download all ({value1}) files',
  },
  wizard127a6: {
    id: 'learningResources.wizard127a6',
    defaultMessage: 'Wizard',
  },
  creatorYamla3edc: {
    id: 'learningResources.creatorYamla3edc',
    defaultMessage: 'Creator (YAML)',
  },
  updatePr71b8c: {
    id: 'learningResources.updatePr71b8c',
    defaultMessage: 'Update PR',
  },
  createPrab28e: {
    id: 'learningResources.createPrab28e',
    defaultMessage: 'Create PR',
  },
  copyaf74f: { id: 'learningResources.copyaf74f', defaultMessage: 'Copy' },
  copied8e3df: {
    id: 'learningResources.copied8e3df',
    defaultMessage: 'Copied',
  },
  creatorViewMode10ff5: {
    id: 'learningResources.creatorViewMode10ff5',
    defaultMessage: 'Creator view mode',
  },
  wizardaf2c4: {
    id: 'learningResources.wizardaf2c4',
    defaultMessage: 'wizard',
  },
  wizardTab3d79b: {
    id: 'learningResources.wizardTab3d79b',
    defaultMessage: 'wizard-tab',
  },
  creatorca0dd: {
    id: 'learningResources.creatorca0dd',
    defaultMessage: 'creator',
  },
  creatorTab10edb: {
    id: 'learningResources.creatorTab10edb',
    defaultMessage: 'creator-tab',
  },
  showingPreviousValidStateInPreviewd84bd: {
    id: 'learningResources.showingPreviousValidStateInPreviewd84bd',
    defaultMessage: '{value1}. Showing previous valid state in preview.',
  },
  loadSampleTemplate633ab: {
    id: 'learningResources.loadSampleTemplate633ab',
    defaultMessage: 'Load Sample Template',
  },
  loadFromFile20048: {
    id: 'learningResources.loadFromFile20048',
    defaultMessage: 'Load from File',
  },
  downloadFiles138e1: {
    id: 'learningResources.downloadFiles138e1',
    defaultMessage: 'Download Files ({value1})',
  },
  loadFromRepo3f5d1: {
    id: 'learningResources.loadFromRepo3f5d1',
    defaultMessage: 'Load from Repo',
  },
  editingde2e3: {
    id: 'learningResources.editingde2e3',
    defaultMessage: 'Editing: {value1}',
  },
  noQuickstartsFounda3833: {
    id: 'learningResources.noQuickstartsFounda3833',
    defaultMessage: 'No quickstarts found',
  },
  openPullRequestsSubmittedByTheQuickstartsCreator9fcb4: {
    id: 'learningResources.openPullRequestsSubmittedByTheQuickstartsCreator9fcb4',
    defaultMessage:
      'Open pull requests submitted by the Quickstarts Creator appear here.',
  },
  noMatchingPullRequests1bca8: {
    id: 'learningResources.noMatchingPullRequests1bca8',
    defaultMessage: 'No matching pull requests',
  },
  selectBundlesda9bb: {
    id: 'learningResources.selectBundlesda9bb',
    defaultMessage: 'Select bundles',
  },
  associatedBundleScc28f: {
    id: 'learningResources.associatedBundleScc28f',
    defaultMessage: 'Associated bundle(s)',
  },
  selectTagsc3cd7: {
    id: 'learningResources.selectTagsc3cd7',
    defaultMessage: 'Select tags',
  },
  resourceTagS1e94c: {
    id: 'learningResources.resourceTagS1e94c',
    defaultMessage: 'Resource tag(s)',
  },
  yamlParseErrorc5703: {
    id: 'learningResources.yamlParseErrorc5703',
    defaultMessage: 'YAML Parse Error',
  },
  creatingAPullRequest9f148: {
    id: 'learningResources.creatingAPullRequest9f148',
    defaultMessage: 'creating a pull request',
  },
  downloadMetadataYamlAndQuickstartYamlFilesSame95a99: {
    id: 'learningResources.downloadMetadataYamlAndQuickstartYamlFilesSame95a99',
    defaultMessage:
      'Download metadata.yaml and quickstart YAML files, same as wizard',
  },
  fixTheProblemsListedAboveTheEditorFirst8a9d7: {
    id: 'learningResources.fixTheProblemsListedAboveTheEditorFirst8a9d7',
    defaultMessage: 'Fix the problems listed above the editor first',
  },
  submitQuickstartYamlAsAGithubPullRequest6ebe4: {
    id: 'learningResources.submitQuickstartYamlAsAGithubPullRequest6ebe4',
    defaultMessage: 'Submit quickstart YAML as a GitHub pull request',
  },
  loadFromRepository8b0f0: {
    id: 'learningResources.loadFromRepository8b0f0',
    defaultMessage: 'Load from Repository',
  },
  loadSourceTypeb5cde: {
    id: 'learningResources.loadSourceTypeb5cde',
    defaultMessage: 'Load source type',
  },
  fromRepository7d8c0: {
    id: 'learningResources.fromRepository7d8c0',
    defaultMessage: 'From repository',
  },
  continueOpenPra49cf: {
    id: 'learningResources.continueOpenPra49cf',
    defaultMessage: 'Continue open PR',
  },
  searchOpenPrs8b2bb: {
    id: 'learningResources.searchOpenPrs8b2bb',
    defaultMessage: 'Search open PRs...',
  },
  searchQuickstarts2f9df: {
    id: 'learningResources.searchQuickstarts2f9df',
    defaultMessage: 'Search quickstarts...',
  },
  error7f2f6: { id: 'learningResources.error7f2f6', defaultMessage: 'Error' },
  repositoryQuickstartsd5161: {
    id: 'learningResources.repositoryQuickstartsd5161',
    defaultMessage: 'Repository quickstarts',
  },
  noOpenCreatorPullRequestseb5a3: {
    id: 'learningResources.noOpenCreatorPullRequestseb5a3',
    defaultMessage: 'No open creator pull requests',
  },
  openCreatorPullRequests3b9bb: {
    id: 'learningResources.openCreatorPullRequests3b9bb',
    defaultMessage: 'Open creator pull requests',
  },
  line3eaec: {
    id: 'learningResources.line3eaec',
    defaultMessage: 'Line {value1}',
  },
  problema5a0d: {
    id: 'learningResources.problema5a0d',
    defaultMessage: 'problem',
  },
  suggestion97e94: {
    id: 'learningResources.suggestion97e94',
    defaultMessage: 'suggestion',
  },
  hideDetailsf8c24: {
    id: 'learningResources.hideDetailsf8c24',
    defaultMessage: 'Hide details',
  },
  showDetails42c9c: {
    id: 'learningResources.showDetails42c9c',
    defaultMessage: 'Show details',
  },
  problem7f2e2: {
    id: 'learningResources.problem7f2e2',
    defaultMessage: 'Problem: ',
  },
  suggestion6419a: {
    id: 'learningResources.suggestion6419a',
    defaultMessage: 'Suggestion: ',
  },
  theSavedFileAlreadyHasThisSoItda047: {
    id: 'learningResources.theSavedFileAlreadyHasThisSoItda047',
    defaultMessage:
      ' The saved file already has this, so it does not block saving.',
  },
  startANewPullRequestFromScratchOr3e4bd: {
    id: 'learningResources.startANewPullRequestFromScratchOr3e4bd',
    defaultMessage:
      'Start a new pull request from scratch or a live doc, or continue an open creator PR (updates that PR instead of opening another).',
  },
  startFromScratch329c6: {
    id: 'learningResources.startFromScratch329c6',
    defaultMessage: 'Start from scratch',
  },
  sourceType5d02e: {
    id: 'learningResources.sourceType5d02e',
    defaultMessage: 'Source type',
  },
  selectAnOpenPullRequest17729: {
    id: 'learningResources.selectAnOpenPullRequest17729',
    defaultMessage: 'Select an open pull request',
  },
  selectSourcee58e9: {
    id: 'learningResources.selectSourcee58e9',
    defaultMessage: 'Select source',
  },
  sourceSelection0d39b: {
    id: 'learningResources.sourceSelection0d39b',
    defaultMessage: 'Source selection',
  },
  pr7b2d8: { id: 'learningResources.pr7b2d8', defaultMessage: 'PR #{value1}' },
  notSavedToAPullRequestYetce929: {
    id: 'learningResources.notSavedToAPullRequestYetce929',
    defaultMessage: 'Not saved to a pull request yet',
  },
  chooseResourcese7e25: {
    id: 'learningResources.chooseResourcese7e25',
    defaultMessage: 'Choose resources',
  },
  newResource2ef27: {
    id: 'learningResources.newResource2ef27',
    defaultMessage: 'New resource',
  },
  theyAreGoneFromThePrSBrancha3cff: {
    id: 'learningResources.theyAreGoneFromThePrSBrancha3cff',
    defaultMessage:
      "{value1}. They are gone from the PR's branch but are not resources this PR deletes, so they cannot be edited or restored here.",
  },
  viewPullRequestOnGithubbd81e: {
    id: 'learningResources.viewPullRequestOnGithubbd81e',
    defaultMessage: 'View pull request on GitHub',
  },
  reviewChangesd174d: {
    id: 'learningResources.reviewChangesd174d',
    defaultMessage: 'Review changes',
  },
  pickExistingResourcesFromTheRepositoryCreateNew78be8: {
    id: 'learningResources.pickExistingResourcesFromTheRepositoryCreateNew78be8',
    defaultMessage:
      'Pick existing resources from the repository, create new ones, or both. Every change is saved together to a single PR that you can keep adding to.',
  },
  continueAnOpenPr3cdab: {
    id: 'learningResources.continueAnOpenPr3cdab',
    defaultMessage: 'Continue an open PR',
  },
  new6403f: { id: 'learningResources.new6403f', defaultMessage: 'New' },
  unsaved2ab06: {
    id: 'learningResources.unsaved2ab06',
    defaultMessage: 'Unsaved',
  },
  discardChangesfa8fc: {
    id: 'learningResources.discardChangesfa8fc',
    defaultMessage: 'Discard changes',
  },
  batchEditore3cfb: {
    id: 'learningResources.batchEditore3cfb',
    defaultMessage: 'Batch editor',
  },
  resource7a104: {
    id: 'learningResources.resource7a104',
    defaultMessage: 'resource',
  },
  resources01894: {
    id: 'learningResources.resources01894',
    defaultMessage: 'resources',
  },
  noUnsavedChanges50532: {
    id: 'learningResources.noUnsavedChanges50532',
    defaultMessage: 'No unsaved changes',
  },
  reviewAndSaveCtrlSInTheEditor29757: {
    id: 'learningResources.reviewAndSaveCtrlSInTheEditor29757',
    defaultMessage: 'Review and save (Ctrl/⌘ + S in the editor)',
  },
  thisPrChangesAFolderThatCannotBe889dd: {
    id: 'learningResources.thisPrChangesAFolderThatCannotBe889dd',
    defaultMessage: 'This PR changes a folder that cannot be loaded',
  },
  thePullRequestChangedSinceItWasLoaded8c883: {
    id: 'learningResources.thePullRequestChangedSinceItWasLoaded8c883',
    defaultMessage: 'The pull request changed since it was loaded',
  },
  saveFailed0a444: {
    id: 'learningResources.saveFailed0a444',
    defaultMessage: 'Save failed',
  },
  editSeveralLearningResourcesInOnePullRequest27ac5: {
    id: 'learningResources.editSeveralLearningResourcesInOnePullRequest27ac5',
    defaultMessage: 'Edit several learning resources in one pull request',
  },
  noResourcesOpen0f022: {
    id: 'learningResources.noResourcesOpen0f022',
    defaultMessage: 'No resources open',
  },
  saveToApplyThePendingChangesOrChoose27b86: {
    id: 'learningResources.saveToApplyThePendingChangesOrChoose27b86',
    defaultMessage:
      'Save to apply the pending changes, or choose resources to keep editing.',
  },
  thisPrDeletesTheResourcesListedRestoreOnefc93a: {
    id: 'learningResources.thisPrDeletesTheResourcesListedRestoreOnefc93a',
    defaultMessage:
      'This PR deletes the resources listed. Restore one, or choose resources to edit.',
  },
  discardNewResourceefd00: {
    id: 'learningResources.discardNewResourceefd00',
    defaultMessage: 'Discard new resource',
  },
  closeResourcecfc01: {
    id: 'learningResources.closeResourcecfc01',
    defaultMessage: 'Close resource',
  },
  removeFromPrUndoAddition55f8d: {
    id: 'learningResources.removeFromPrUndoAddition55f8d',
    defaultMessage: 'Remove from PR (undo addition)…',
  },
  removeChangesFromPrdefee: {
    id: 'learningResources.removeChangesFromPrdefee',
    defaultMessage: 'Remove changes from PR…',
  },
  deleteResource00c03: {
    id: 'learningResources.deleteResource00c03',
    defaultMessage: 'Delete resource',
  },
  layout972ad: {
    id: 'learningResources.layout972ad',
    defaultMessage: 'Layout',
  },
  editorc7e9f: {
    id: 'learningResources.editorc7e9f',
    defaultMessage: 'Editor',
  },
  splitfc823: { id: 'learningResources.splitfc823', defaultMessage: 'Split' },
  previewf1fbb: {
    id: 'learningResources.previewf1fbb',
    defaultMessage: 'Preview',
  },
  thisResourceHasNoContentFileb59b2: {
    id: 'learningResources.thisResourceHasNoContentFileb59b2',
    defaultMessage: 'This resource has no content file.',
  },
  thisResourceHasNoMetadataFile6ff13: {
    id: 'learningResources.thisResourceHasNoMetadataFile6ff13',
    defaultMessage: 'This resource has no metadata file.',
  },
  savinge7912: {
    id: 'learningResources.savinge7912',
    defaultMessage: 'saving',
  },
  card2ab05: { id: 'learningResources.card2ab05', defaultMessage: 'card' },
  savingChanges21fc9: {
    id: 'learningResources.savingChanges21fc9',
    defaultMessage: 'Saving changes',
  },
  discardAndOpen96696: {
    id: 'learningResources.discardAndOpen96696',
    defaultMessage: 'Discard and open',
  },
  keepMyChanges118b1: {
    id: 'learningResources.keepMyChanges118b1',
    defaultMessage: 'Keep my changes',
  },
  title768e0: { id: 'learningResources.title768e0', defaultMessage: 'Title' },
  updatedf2f85: {
    id: 'learningResources.updatedf2f85',
    defaultMessage: 'Updated',
  },
  opencf9b7: { id: 'learningResources.opencf9b7', defaultMessage: 'Open' },
  noOpenCreatorPullRequests64ad8: {
    id: 'learningResources.noOpenCreatorPullRequests64ad8',
    defaultMessage: 'No open creator pull requests.',
  },
  loadsEveryResourceThePullRequestChangesAs5c265: {
    id: 'learningResources.loadsEveryResourceThePullRequestChangesAs5c265',
    defaultMessage:
      'Loads every resource the pull request changes, as it is on its branch.',
  },
  change7550b: {
    id: 'learningResources.change7550b',
    defaultMessage: 'change',
  },
  changes49a04: {
    id: 'learningResources.changes49a04',
    defaultMessage: 'changes',
  },
  searchByTitleNumberOrBranchfd674: {
    id: 'learningResources.searchByTitleNumberOrBranchfd674',
    defaultMessage: 'Search by title, number, or branch',
  },
  searchPullRequestsd64ed: {
    id: 'learningResources.searchPullRequestsd64ed',
    defaultMessage: 'Search pull requests',
  },
  actionsc3cd6: {
    id: 'learningResources.actionsc3cd6',
    defaultMessage: 'Actions',
  },
  changedByPrRemoveChangesFromPrRestores1af65: {
    id: 'learningResources.changedByPrRemoveChangesFromPrRestores1af65',
    defaultMessage:
      '{resourceNames} {count, plural, one {is} other {are}} changed by PR #{prNumber}. Remove changes from PR restores {count, plural, one {it} other {them}} to how {count, plural, one {it was} other {they were}} before this PR on your next save.',
  },
  addedByPrRemoveChangesFromPrUndoes4434c: {
    id: 'learningResources.addedByPrRemoveChangesFromPrUndoes4434c',
    defaultMessage:
      '{resourceNames} {count, plural, one {was} other {were}} added by PR #{prNumber}. Remove changes from PR undoes the addition on your next save.',
  },
  closingOnlyDiscardsUnsavedChangesTo76103: {
    id: 'learningResources.closingOnlyDiscardsUnsavedChangesTo76103',
    defaultMessage: 'Closing only discards unsaved changes to {element1}.',
  },
  unsavedChangesToWillBeLost3c301: {
    id: 'learningResources.unsavedChangesToWillBeLost3c301',
    defaultMessage: 'Unsaved changes to {element1} will be lost.',
  },
  notBeenSavedYetAndWillBeDiscarded3569b: {
    id: 'learningResources.notBeenSavedYetAndWillBeDiscarded3569b',
    defaultMessage:
      '{resourceNames} {count, plural, one {has} other {have}} not been saved yet and will be discarded.',
  },
  closingNeverDeletesAPublishedResourceToDeletefe712: {
    id: 'learningResources.closingNeverDeletesAPublishedResourceToDeletefe712',
    defaultMessage:
      '{hasFromPR, select, 1 {Close only keeps everything already saved to the PR. } other {}}Closing never deletes a published resource{hasOtherPR, select, 1 {, and changes already saved to PR #{prNumber} stay in it} other {}}. To delete one, use Delete resource.',
  },
  removeChangesFromPr2d201: {
    id: 'learningResources.removeChangesFromPr2d201',
    defaultMessage: 'Remove changes from PR',
  },
  closeOnlyd8a77: {
    id: 'learningResources.closeOnlyd8a77',
    defaultMessage: 'Close only',
  },
  discard36fff: {
    id: 'learningResources.discard36fff',
    defaultMessage: 'Discard',
  },
  closeResources320ab: {
    id: 'learningResources.closeResources320ab',
    defaultMessage: 'Close resources',
  },
  source6d031: {
    id: 'learningResources.source6d031',
    defaultMessage: 'Source: {value1} · {element2}',
  },
  selected5cccf: {
    id: 'learningResources.selected5cccf',
    defaultMessage: '{value1} selected{value2}',
  },
  resource02149: {
    id: 'learningResources.resource02149',
    defaultMessage: 'Resource',
  },
  updateWorkspace599c5: {
    id: 'learningResources.updateWorkspace599c5',
    defaultMessage: 'Update workspace',
  },
  searchTitleOrResourceId3b716: {
    id: 'learningResources.searchTitleOrResourceId3b716',
    defaultMessage: 'Search title or resource ID',
  },
  searchResourcesd92b9: {
    id: 'learningResources.searchResourcesd92b9',
    defaultMessage: 'Search resources',
  },
  failedToLoadResourcesFromTheRepositorya5b3d: {
    id: 'learningResources.failedToLoadResourcesFromTheRepositorya5b3d',
    defaultMessage: 'Failed to load resources from the repository.',
  },
  repositoryResources7771d: {
    id: 'learningResources.repositoryResources7771d',
    defaultMessage: 'Repository resources',
  },
  selectAllMatchingResources6c924: {
    id: 'learningResources.selectAllMatchingResources6c924',
    defaultMessage: 'Select all matching resources',
  },
  selectAllResources1d036: {
    id: 'learningResources.selectAllResources1d036',
    defaultMessage: 'Select all resources',
  },
  statusbae7d: {
    id: 'learningResources.statusbae7d',
    defaultMessage: 'Status',
  },
  noResourcesFound66bdc: {
    id: 'learningResources.noResourcesFound66bdc',
    defaultMessage: 'No resources found.',
  },
  thisDocumentCannotBeRenderedYetCheckThat16db7: {
    id: 'learningResources.thisDocumentCannotBeRenderedYetCheckThat16db7',
    defaultMessage:
      'This document cannot be rendered yet. Check that its structure matches a learning resource (for example, that each task is a mapping).',
  },
  previewView54faf: {
    id: 'learningResources.previewView54faf',
    defaultMessage: 'Preview view',
  },
  catalogCarda6c60: {
    id: 'learningResources.catalogCarda6c60',
    defaultMessage: 'Catalog card',
  },
  quickStartOverviewf6081: {
    id: 'learningResources.quickStartOverviewf6081',
    defaultMessage: 'Quick start overview',
  },
  summary12b71: {
    id: 'learningResources.summary12b71',
    defaultMessage: 'Summary',
  },
  previewUnavailable36d31: {
    id: 'learningResources.previewUnavailable36d31',
    defaultMessage: 'Preview unavailable',
  },
  unsaved3c4a5: {
    id: 'learningResources.unsaved3c4a5',
    defaultMessage: ' (unsaved)',
  },
  renamed45272: {
    id: 'learningResources.renamed45272',
    defaultMessage: 'Renamed{element1}',
  },
  noResourcesMatch93e84: {
    id: 'learningResources.noResourcesMatch93e84',
    defaultMessage: 'No resources match.',
  },
  hasAProblemb6f65: {
    id: 'learningResources.hasAProblemb6f65',
    defaultMessage: 'Has a problem',
  },
  resources87df6: {
    id: 'learningResources.resources87df6',
    defaultMessage: 'Resources',
  },
  filterResources70c71: {
    id: 'learningResources.filterResources70c71',
    defaultMessage: 'Filter resources',
  },
  pfMGroupStart3c9a3: {
    id: 'learningResources.pfMGroupStart3c9a3',
    defaultMessage: ' pf-m-group-start',
  },
  nothingIsSavedUntilTheseAreFixedProblems274bf: {
    id: 'learningResources.nothingIsSavedUntilTheseAreFixedProblems274bf',
    defaultMessage:
      "Nothing is saved until these are fixed. Problems in a resource's YAML are also marked on their line in the editor.",
  },
  yourEditsAreKeptCopyAnythingYouNeedd9bb7: {
    id: 'learningResources.yourEditsAreKeptCopyAnythingYouNeedd9bb7',
    defaultMessage:
      'Your edits are kept. Copy anything you need, then reopen the PR with Continue open PR before saving again.',
  },
  renamede5ad1: {
    id: 'learningResources.renamede5ad1',
    defaultMessage: 'Renamed',
  },
  changesRemovedFromPrb258b: {
    id: 'learningResources.changesRemovedFromPrb258b',
    defaultMessage: 'Changes removed from PR',
  },
  thisPullRequestSChangesToAreRemovede978d: {
    id: 'learningResources.thisPullRequestSChangesToAreRemovede978d',
    defaultMessage:
      "This pull request's changes to {element1} are removed. Its files in {element2} go back to how they were before this PR, or the directory goes away if this PR added it.",
  },
  thisIsNotADeletionOfAPublished48105: {
    id: 'learningResources.thisIsNotADeletionOfAPublished48105',
    defaultMessage:
      'This is not a deletion of a published resource; nothing outside this pull request changes.',
  },
  createPullRequestf15f5: {
    id: 'learningResources.createPullRequestf15f5',
    defaultMessage: 'Create pull request',
  },
  fixTheseProblemsBeforeSavingc2832: {
    id: 'learningResources.fixTheseProblemsBeforeSavingc2832',
    defaultMessage: 'Fix these problems before saving',
  },
  changedFilesfe25a: {
    id: 'learningResources.changedFilesfe25a',
    defaultMessage: 'Changed files',
  },
  deleted441bd: {
    id: 'learningResources.deleted441bd',
    defaultMessage: 'Deleted',
  },
  restoredb54d6: {
    id: 'learningResources.restoredb54d6',
    defaultMessage: 'Restored',
  },
  deletedWhenThePrMerges026c6: {
    id: 'learningResources.deletedWhenThePrMerges026c6',
    defaultMessage: 'deleted when the PR merges',
  },
  restoredAsItWasBeforeThisPra460f: {
    id: 'learningResources.restoredAsItWasBeforeThisPra460f',
    defaultMessage: 'restored as it was before this PR',
  },
  newFile6e7df: {
    id: 'learningResources.newFile6e7df',
    defaultMessage: 'new file',
  },
  pullRequestTitle6ef8f: {
    id: 'learningResources.pullRequestTitle6ef8f',
    defaultMessage: 'Pull request title',
  },
  eGUpdateInventoryDocumentationUrlsa2cc0: {
    id: 'learningResources.eGUpdateInventoryDocumentationUrlsa2cc0',
    defaultMessage: 'e.g. Update Inventory documentation URLs',
  },
  pullRequestDescription6bcfb: {
    id: 'learningResources.pullRequestDescription6bcfb',
    defaultMessage: 'Pull request description',
  },
  commitMessagea6359: {
    id: 'learningResources.commitMessagea6359',
    defaultMessage: 'Commit message',
  },
  noLineChangese52e3: {
    id: 'learningResources.noLineChangese52e3',
    defaultMessage: 'No line changes.',
  },
  showUnchangedLines2dd42: {
    id: 'learningResources.showUnchangedLines2dd42',
    defaultMessage: 'Show {value1} unchanged lines ({value2}–{value3})',
  },
  lineChanges66f42: {
    id: 'learningResources.lineChanges66f42',
    defaultMessage: 'Line changes',
  },
  backb52b3: { id: 'learningResources.backb52b3', defaultMessage: 'Back' },
  nextbc981: { id: 'learningResources.nextbc981', defaultMessage: 'Next' },
  minutesbe2e2: {
    id: 'learningResources.minutesbe2e2',
    defaultMessage: 'minutes',
  },
  addAnotherLearningResourced11db: {
    id: 'learningResources.addAnotherLearningResourced11db',
    defaultMessage: 'Add another learning resource',
  },
  overview61a36: {
    id: 'learningResources.overview61a36',
    defaultMessage: '{value1} overview',
  },
  discardNewResources: {
    id: 'learningResources.creator.discardNewResources',
    defaultMessage:
      'Discard new {count, plural, one {resource} other {# resources}}?',
  },
  closeResourceCount: {
    id: 'learningResources.creator.closeResourceCount',
    defaultMessage:
      'Close {count, plural, one {resource} other {# resources}}?',
  },
  learnMoreAboutHybridCloudConsoleLearningResourcesbde51: {
    id: 'learningResources.learnMoreAboutHybridCloudConsoleLearningResourcesbde51',
    defaultMessage: 'Learn more about Hybrid Cloud Console Learning Resources.',
  },
  unsavedResources7e3bd: {
    id: 'learningResources.unsavedResources7e3bd',
    defaultMessage: 'unsaved resources',
  },
  developersRedhatCom2f587: {
    id: 'learningResources.developersRedhatCom2f587',
    defaultMessage: 'developers.redhat.com',
  },
  cloudRedhatComb79b8: {
    id: 'learningResources.cloudRedhatComb79b8',
    defaultMessage: 'cloud.redhat.com',
  },
  redhatCombd241: {
    id: 'learningResources.redhatCombd241',
    defaultMessage: 'redhat.com',
  },
  quickStartb342f: {
    id: 'learningResources.quickStartb342f',
    defaultMessage: 'Quick start',
  },
  docsQuickstartsWillBeMovedToDocsQuickstartsd7e3e: {
    id: 'learningResources.docsQuickstartsWillBeMovedToDocsQuickstartsd7e3e',
    defaultMessage:
      'docs/quickstarts/{value1}/ will be moved to docs/quickstarts/{value2}/.',
  },
  docsQuickstartsIsAddedAndDocsQuickstartsIscacd9: {
    id: 'learningResources.docsQuickstartsIsAddedAndDocsQuickstartsIscacd9',
    defaultMessage:
      'docs/quickstarts/{value1}/ is added and docs/quickstarts/{value2}/ is left as it is.',
  },
  correctRepo956e7: {
    id: 'learningResources.correctRepo956e7',
    defaultMessage: 'correct repo',
  },
  from89fde: {
    id: 'learningResources.from89fde',
    defaultMessage: ' from {value1}',
  },
});
