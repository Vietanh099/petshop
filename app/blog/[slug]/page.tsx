import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Calendar, User, Clock, Facebook, Twitter, LinkIcon, ArrowLeft, Eye } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import type { Metadata } from 'next'

// Fetch post data from API
async function getPost(slug: string) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/posts/${slug}`, {
      cache: 'no-store', // Always get fresh data
    })

    if (!response.ok) {
      return null
    }

    const result = await response.json()

    if (!result.success) {
      return null
    }

    return result.data
  } catch (error) {
    console.error('Error fetching post:', error)
    return null
  }
}

// Generate metadata for SEO
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const data = await getPost(slug)

  if (!data) {
    return {
      title: 'Bài viết không tìm thấy',
    }
  }

  const post = data.post

  return {
    title: post.seo?.metaTitle || post.title,
    description: post.seo?.metaDescription || post.excerpt,
    keywords: post.seo?.keywords || post.tags,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.featuredImage ? [post.featuredImage] : [],
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author?.fullName || 'Admin'],
      tags: post.tags,
    },
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const data = await getPost(slug)

  if (!data) {
    notFound()
  }

  const { post, relatedPosts } = data

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date)
  }
  return (
    <>
      {/* Back Button */}
      <div className="border-b border-border bg-card/50">
          <div className="container mx-auto px-4 py-4">
            <Button variant="ghost" asChild>
              <Link href="/blog">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </Link>
            </Button>
          </div>
        </div>

        <article className="py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            {/* Header */}
            <div className="mb-8">
              <Badge className="mb-4 bg-primary text-primary-foreground">{post.category}</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance leading-tight">
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-6">
                <span className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {post.author?.fullName || 'Admin'}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {formatDate(post.publishedAt || post.createdAt)}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {post.readingTime} phút đọc
                </span>
                <span className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  {post.viewCount || 0} lượt xem
                </span>
              </div>

              {/* Share Buttons */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground mr-2">Chia sẻ:</span>
                <Button variant="outline" size="icon-sm">
                  <Facebook className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon-sm">
                  <Twitter className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon-sm">
                  <LinkIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Featured Image */}
            {post.featuredImage && (
              <div className="relative aspect-video rounded-xl overflow-hidden mb-12 bg-muted">
                <Image
                  src={post.featuredImage}
                  alt={post.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            )}

            {/* Content */}
            <div
              className="prose prose-lg max-w-none
                prose-headings:text-foreground prose-headings:font-bold
                prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6
                prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4
                prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-6
                prose-ul:text-muted-foreground prose-ul:leading-relaxed
                prose-li:mb-2
                prose-strong:text-foreground"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            <Separator className="my-12" />

            {/* Author Info */}
            {post.author && (
              <Card className="bg-muted/50">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {post.author.avatar ? (
                      <div className="h-16 w-16 rounded-full overflow-hidden flex-shrink-0">
                        <Image
                          src={post.author.avatar}
                          alt={post.author.fullName}
                          width={64}
                          height={64}
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-16 w-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl flex-shrink-0">
                        {post.author.fullName?.charAt(0) || 'A'}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-foreground mb-2">{post.author.fullName}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {post.author.role === 'admin' ? 'Quản trị viên' : 'Biên tập viên'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </article>

        {/* Related Posts */}
        {relatedPosts && relatedPosts.length > 0 && (
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold text-foreground mb-8 text-center">Bài viết liên quan</h2>
              <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {relatedPosts.map((relatedPost: any) => (
                  <Link key={relatedPost.slug} href={`/blog/${relatedPost.slug}`}>
                    <Card className="h-full hover:shadow-lg transition-all duration-300 overflow-hidden group">
                      {relatedPost.featuredImage && (
                        <div className="relative aspect-video overflow-hidden bg-muted">
                          <Image
                            src={relatedPost.featuredImage}
                            alt={relatedPost.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors leading-relaxed">
                          {relatedPost.title}
                        </h3>
                        {relatedPost.excerpt && (
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                            {relatedPost.excerpt}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{relatedPost.readingTime} phút đọc</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
    </>
  )
}
