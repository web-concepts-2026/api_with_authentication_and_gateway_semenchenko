export async function apiHandler(request, reply){
    const { page, limit } = request.query

    const params = new URLSearchParams()

    if(page){
        params.set('page', page)
    }

    if(limit){
        params.set('limit', limit)
    }

    const url = `${process.env.API_BASE_URL}/api/products?${params}`

    try {
        const response = await fetch(url)

        if (!response.ok){
            reply.code(502)
            return reply.send({ error: response.status })
        }
        return await response.json()
    } catch {
        reply.code(502)
        return reply.send({ error: 'Bad gateway' })
    }

}